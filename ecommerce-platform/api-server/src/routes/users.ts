import { Router, Request, Response } from 'express';

interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

const router = Router();

router.get('/', (req: AuthRequest, res: Response) => {
    res.json({
        user_id: req.user?.id,
        user_email: req.user?.email,
        message: 'User route'
    });
});

export default router;
