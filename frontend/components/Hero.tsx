
import { motion } from 'framer-motion';
import { FileText, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

export function Hero() {
    return (
        <div className="relative overflow-hidden bg-white pt-16 pb-12 text-center lg:pt-24 lg:pb-16">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <FileText className="h-6 w-6" />
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl mb-6">
                        Beat the ATS with <span className="text-blue-600">AI Precision</span>
                    </h1>
                    <p className="mx-auto max-w-2xl text-lg text-slate-600 mb-8">
                        Turn your LinkedIn and GitHub profiles into a recruiter-ready, ATS-optimized resume in seconds. No templates to fiddle with—just pure, parseable content.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="flex justify-center gap-8 text-sm font-medium text-slate-600"
                >
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <span>ATS Optimized</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-blue-500" />
                        <span>Recruiter Friendly</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-yellow-500" />
                        <span>AI Powered</span>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
