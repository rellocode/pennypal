'use client';

import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export default function TrustAnchor() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.7 }}
      className="mx-5 mt-4 flex items-center justify-center gap-2 py-2"
    >
      <ShieldCheck className="w-4 h-4 text-emerald-500" />
      <span className="text-xs text-gray-400 font-medium">
        Bills protected ✅ · Updated just now
      </span>
    </motion.div>
  );
}
