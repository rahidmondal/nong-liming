import { motion } from 'framer-motion';

interface CharacterFeedbackProps {
  characters: string[];
  confidenceScore: number;
}

export function confidenceClasses(score: number, good = 80, okay = 50): string {
  if (score > good) return 'border-success/40 bg-success/10 text-success';
  if (score > okay) return 'border-warning/40 bg-warning/10 text-warning';
  return 'border-destructive/40 bg-destructive/10 text-destructive';
}

export function CharacterFeedback({ characters, confidenceScore }: CharacterFeedbackProps) {
  if (characters.length === 0) return null;
  const colorClass = confidenceClasses(confidenceScore);

  return (
    <div className="flex justify-center gap-2 mt-4 px-2">
      {characters.map((char, index) => (
        <motion.div
          key={`${char}-${String(index)}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`flex flex-col items-center justify-center min-w-12 px-3 py-2 rounded-xl border ${colorClass}`}
        >
          <span className="text-2xl font-bold">{char}</span>
        </motion.div>
      ))}
    </div>
  );
}
