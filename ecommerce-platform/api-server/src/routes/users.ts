import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';

interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

const router = Router();

// Get user profile
router.get('/profile', authenticate, async (req: AuthRequest, res: Response) => {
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
router.patch('/profile', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { name, email } = req.body;
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// Get user orders
router.get('/orders', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        res.json({ orders: [] });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

router.get('/', (req: AuthRequest, res: Response) => {
    res.json({
        user_id: req.user?.id,
        user_email: req.user?.email,
        message: 'User route'
    });
});

export default router;
