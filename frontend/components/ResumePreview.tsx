
"use client";

import { ResumeSchema, ExperienceItem, ProjectItem, EducationItem } from '@/lib/types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Download, Edit2, Eye, EyeOff, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

// Extended types for UI state (visibility)
// We cast the incoming data to these types internally
interface UIExperienceItem extends ExperienceItem {
    hidden?: boolean;
}
interface UIProjectItem extends ProjectItem {
    hidden?: boolean;
}
interface UIEducationItem extends EducationItem {
    hidden?: boolean;
}

interface ResumePreviewProps {
    data: ResumeSchema;
    onUpdate: (newData: ResumeSchema) => void;
    onDownload: () => void;
}

export function ResumePreview({ data, onUpdate, onDownload }: ResumePreviewProps) {
    const [isEditing, setIsEditing] = useState(false);

    // Helper to update deeply nested state
    const updateField = (path: string, value: any) => {
        const newData = JSON.parse(JSON.stringify(data));
        const parts = path.split('.');
        let current = newData;
        for (let i = 0; i < parts.length - 1; i++) {
            // Handle array indices
            if (parts[i].includes('[')) {
                const [key, idxStr] = parts[i].split('[');
                const idx = parseInt(idxStr.replace(']', ''));
                current = current[key][idx];
            } else {
                current = current[parts[i]];
            }
        }
        const lastPart = parts[parts.length - 1];
        if (lastPart.includes('[')) {
            const [key, idxStr] = lastPart.split('[');
            const idx = parseInt(idxStr.replace(']', ''));
            current[key][idx] = value;
        } else {
            current[lastPart] = value;
        }
        onUpdate(newData);
    };

    // Helper for array manipulation
    const toggleVisibility = (section: 'experience' | 'projects' | 'education', index: number) => {
        const newData = JSON.parse(JSON.stringify(data));
        const item = newData[section][index];
        item.hidden = !item.hidden;
        onUpdate(newData);
    };

    const moveItem = (section: 'experience' | 'projects' | 'education', index: number, direction: 'up' | 'down') => {
        const newData = JSON.parse(JSON.stringify(data));
        const list = newData[section];
        if (direction === 'up' && index > 0) {
            [list[index], list[index - 1]] = [list[index - 1], list[index]];
        } else if (direction === 'down' && index < list.length - 1) {
            [list[index], list[index + 1]] = [list[index + 1], list[index]];
        }
        onUpdate(newData);
    };

    // Renderers for editable fields
    const EditableText = ({
        value,
        path,
        className,
        multiline = false
    }: { value: string, path: string, className?: string, multiline?: boolean }) => {
        if (!isEditing) return <span className={className}>{value}</span>;

        if (multiline) {
            return (
                <textarea
                    value={value || ''}
                    onChange={(e) => updateField(path, e.target.value)}
                    className={clsx("w-full bg-slate-50 border border-slate-200 rounded p-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none", className)}
                    rows={3}
                />
            );
        }
        return (
            <input
                type="text"
                value={value || ''}
                onChange={(e) => updateField(path, e.target.value)}
                className={clsx("w-full bg-slate-50 border-b border-transparent focus:border-blue-500 outline-none px-1", className)}
            />
        );
    };

    // Quality Score Calculation
    const calculateScore = () => {
        let score = 0;
        if (data.education.length > 0) score += 15;
        if (data.education.some(e => e.gpa || (e.coursework && e.coursework.length > 0))) score += 10;
        if (data.projects.length >= 3) score += 20;
        if (data.experience.length > 0) score += 20;
        if (data.skills.length > 0) score += 15;
        if (data.summary.length > 50 && data.summary.length < 500) score += 10; // Reasonable summary
        if (data.skills.some(s => s.includes(':'))) score += 10; // Grouped skills

        return Math.min(100, score);
    };

    const score = calculateScore();
    const getScoreColor = (s: number) => {
        if (s >= 80) return 'text-green-600 bg-green-50 border-green-200';
        if (s >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    return (
        <div className="flex flex-col h-full bg-white">
            <div className="border-b border-slate-100 bg-slate-50/50 p-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    <Button
                        variant={isEditing ? "primary" : "ghost"}
                        size="sm"
                        onClick={() => setIsEditing(!isEditing)}
                        className="gap-2"
                    >
                        <Edit2 className="h-4 w-4" />
                        {isEditing ? 'Done Editing' : 'Edit Content'}
                    </Button>
                    {isEditing && <span className="text-xs text-slate-500">Click text to edit.</span>}
                </div>

                <Button onClick={onDownload} size="sm" className="gap-2 clay-button shadow-none">
                    <Download className="h-4 w-4" />
                    Download PDF
                </Button>
            </div>

            <div className="p-8 overflow-y-auto bg-white grow">
                {/* Header */}
                <div className="text-center border-b-2 border-slate-800 pb-6 mb-6">
                    <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-wide mb-2">
                        <EditableText value={data.personal_info.full_name} path="personal_info.full_name" />
                    </h1>
                    <div className="text-sm text-slate-600 flex flex-wrap justify-center gap-3">
                        {/* Note: Contact info editing simplified for MVP */}
                        {data.personal_info.email && <span>{data.personal_info.email}</span>}
                        {data.personal_info.phone && <span>| {data.personal_info.phone}</span>}
                        {data.personal_info.github && <span>| {data.personal_info.github}</span>}
                    </div>
                </div>

                {/* Summary */}
                <div className="mb-6">
                    <h2 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 mb-2 pb-1">
                        Professional Summary
                    </h2>
                    <div className="text-sm text-slate-700 leading-relaxed">
                        <EditableText value={data.summary} path="summary" multiline />
                    </div>
                </div>

                {/* Highlights */}
                {data.highlights && data.highlights.length > 0 && (
                    <div className="mb-6">
                        <h2 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 mb-2 pb-1">
                            Highlights
                        </h2>
                        <ul className="list-disc list-outside ml-4 space-y-1">
                            {data.highlights.map((highlight, idx) => (
                                <li key={idx} className="text-sm text-slate-700 pl-1">
                                    <EditableText value={highlight} path={`highlights[${idx}]`} />
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Skills */}
                <div className="mb-6">
                    <h2 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 mb-2 pb-1">
                        Technical Skills
                    </h2>
                    {isEditing ? (
                        <textarea
                            className="w-full text-sm p-1 border rounded mt-1 bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
                            rows={5}
                            value={data.skills.join('\n')}
                            onChange={(e) => updateField('skills', e.target.value.split('\n').filter(s => s.trim()))}
                        />
                    ) : (
                        <ul className="list-none pl-0 space-y-1">
                            {data.skills.map((skill, idx) => {
                                const parts = skill.split(':');
                                const hasCategory = parts.length > 1;
                                const category = hasCategory ? parts[0] : null;
                                const content = hasCategory ? parts.slice(1).join(':') : skill;

                                return (
                                    <li key={idx} className="text-sm text-slate-700">
                                        {hasCategory ? <span className="font-semibold text-slate-900">{category}:</span> : null}
                                        {content}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {/* Experience */}
                {/* Only show header if there are visible items or we are editing */}
                {(isEditing || data.experience.some(job => !(job as UIExperienceItem).hidden)) && (
                    <div className="mb-6">
                        <h2 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 mb-4 pb-1">
                            Experience
                        </h2>
                        <div className="space-y-4">
                            {data.experience.map((job, idx) => {
                                const hidden = (job as UIExperienceItem).hidden;
                                if (!isEditing && hidden) return null;

                                return (
                                    <div key={idx} className={clsx("relative group", hidden && "opacity-50 grayscale")}>
                                        {isEditing && (
                                            <div className="absolute -left-8 top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => moveItem('experience', idx, 'up')} className="p-1 hover:bg-slate-100 rounded" title="Move Up"><ArrowUp className="h-3 w-3" /></button>
                                                <button onClick={() => moveItem('experience', idx, 'down')} className="p-1 hover:bg-slate-100 rounded" title="Move Down"><ArrowDown className="h-3 w-3" /></button>
                                                <button onClick={() => toggleVisibility('experience', idx)} className="p-1 hover:bg-slate-100 rounded" title={hidden ? "Show" : "Hide"}>
                                                    {hidden ? <EyeOff className="h-3 w-3 text-red-400" /> : <Eye className="h-3 w-3 text-slate-400" />}
                                                </button>
                                            </div>
                                        )}

                                        <div className="flex justify-between items-baseline mb-1">
                                            <h3 className="font-bold text-slate-900 text-sm">
                                                <EditableText value={job.company} path={`experience[${idx}].company`} />
                                            </h3>
                                            <span className="text-xs text-slate-600 font-medium">
                                                <EditableText value={job.duration} path={`experience[${idx}].duration`} />
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-baseline mb-2 italic">
                                            <span className="text-sm text-slate-800">
                                                <EditableText value={job.role} path={`experience[${idx}].role`} />
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                <EditableText value={job.location || ''} path={`experience[${idx}].location`} />
                                            </span>
                                        </div>
                                        <ul className="list-disc list-outside ml-4 space-y-1">
                                            {job.bullets.map((bull, i) => (
                                                <li key={i} className="text-sm text-slate-700 pl-1 marker:text-slate-400">
                                                    <EditableText value={bull} path={`experience[${idx}].bullets[${i}]`} multiline />
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Projects */}
                <div className="mb-6">
                    <h2 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 mb-4 pb-1">
                        Projects
                    </h2>
                    <div className="space-y-4">
                        {data.projects.map((proj, idx) => {
                            const hidden = (proj as UIProjectItem).hidden;
                            if (!isEditing && hidden) return null;
                            return (
                                <div key={idx} className={clsx("relative group", hidden && "opacity-50 grayscale")}>
                                    {isEditing && (
                                        <div className="absolute -left-8 top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => moveItem('projects', idx, 'up')} className="p-1 hover:bg-slate-100 rounded"><ArrowUp className="h-3 w-3" /></button>
                                            <button onClick={() => moveItem('projects', idx, 'down')} className="p-1 hover:bg-slate-100 rounded"><ArrowDown className="h-3 w-3" /></button>
                                            <button onClick={() => toggleVisibility('projects', idx)} className="p-1 hover:bg-slate-100 rounded">
                                                {hidden ? <EyeOff className="h-3 w-3 text-red-400" /> : <Eye className="h-3 w-3 text-slate-400" />}
                                            </button>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="font-bold text-slate-900 text-sm">
                                            <EditableText value={proj.name} path={`projects[${idx}].name`} />
                                        </h3>
                                        <span className="text-xs text-slate-600">
                                            {proj.link && <EditableText value={proj.link} path={`projects[${idx}].link`} />}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-600 mb-1">
                                        <span className="font-semibold">Tech:</span> {proj.technologies.join(', ')}
                                    </p>
                                    <p className="text-sm text-slate-700">
                                        <EditableText value={proj.description} path={`projects[${idx}].description`} multiline />
                                    </p>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Education */}
                <div className="mb-6">
                    <h2 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-300 mb-4 pb-1">
                        Education
                    </h2>
                    <div className="space-y-4">
                        {data.education.map((edu, idx) => (
                            <div key={idx} className="flex flex-col">
                                <div className="flex justify-between items-baseline">
                                    <h3 className="font-bold text-slate-900 text-sm">{edu.institution}</h3>
                                    <span className="text-xs text-slate-600 font-medium">{edu.duration}</span>
                                </div>
                                <div className="text-sm text-slate-700">
                                    {edu.degree}
                                    {edu.gpa && <span className="text-slate-500"> | GPA: {edu.gpa}</span>}
                                </div>
                                {edu.honors && edu.honors.length > 0 && (
                                    <div className="text-xs italic text-slate-600 mt-1">
                                        Honors: {edu.honors.join(', ')}
                                    </div>
                                )}
                                {data.is_student && edu.coursework && edu.coursework.length > 0 && (
                                    <div className="text-xs text-slate-700 mt-1">
                                        <span className="font-semibold">Coursework:</span> {edu.coursework.join(', ')}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
