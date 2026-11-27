import { ZodError } from 'zod';
export const notFound = (_req, res) => res.status(404).json({ message: 'Not found' });
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) return res.status(400).json({ message: 'Invalid input', issues: err.issues });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error' });
};
