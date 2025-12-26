import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get user profile
router.get('/profile', authenticate, async (req: Request, res: Response) => {
    try {
        res.json({
            id: req.user?.id,
            email: req.user?.email,
            name: req.user?.name,
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

// Update user profile
router.patch('/profile', authenticate, async (req: Request, res: Response) => {
    try {
        const { name, email } = req.body;
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// Get user orders
router.get('/orders', authenticate, async (req: Request, res: Response) => {
    try {
        res.json({ orders: [] });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

export default router;
