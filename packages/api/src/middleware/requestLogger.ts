/**
 * Request Logger Middleware
 * Logs incoming requests and responses.
 */

import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  // Log request
  console.log(`📥 ${req.method} ${req.path}`, {
    query: req.query,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  // Log response
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const level = status >= 500 ? '🔴' : status >= 400 ? '🟡' : '🟢';

    console.log(`${level} ${req.method} ${req.path} ${status} ${duration}ms`);
  });

  next();
}