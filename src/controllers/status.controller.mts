import type { RequestHandler } from 'express';

export const getHealth: RequestHandler = (_req, res) => {
  res.status(200).json({ status: 'success', message: 'Server is running' });
};

export const getApiRoot: RequestHandler = (_req, res) => {
  res.json({ title: 'API V1' });
};
