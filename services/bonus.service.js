import User from "../models/user.model.js";

export const getUserBonusStatus = async (telegramId) => {
    try {
        const user = await User.findOne({ telegramId: parseInt(telegramId) });
        if (!user) {
            throw new Error('User not found');
        }

        const pendingBonus = user.bonusHistory.find(b =>
            b.type === 'review_bonus' && b.status === 'pending'
        );

        const approvedBonus = user.bonusHistory.find(b =>
            b.type === 'review_bonus' && b.status === 'approved'
        );

        return {
            hasPendingBonus: !!pendingBonus,
            hasClaimedBonus: !!approvedBonus,
            submittedDate: pendingBonus ? pendingBonus.grantedDate.toLocaleDateString() : null,
            claimedDate: approvedBonus ? approvedBonus.grantedDate.toLocaleDateString() : null,
            bonusEndDate: approvedBonus ? new Date(approvedBonus.grantedDate.getTime() + approvedBonus.daysGranted * 24 * 60 * 60 * 1000).toLocaleDateString() : null,
            totalBonusDays: user.bonus
        };
    } catch (error) {
        console.error('Error getting user bonus status:', error);
        throw error;
    }
};

export const submitReviewBonus = async (telegramId, reviewUrl = null) => {
    try {
        const user = await User.findOne({ telegramId: parseInt(telegramId) });
        if (!user) {
            throw new Error('User not found');
        }

        await user.claimReviewBonus(reviewUrl);
        return { success: true, message: 'Review bonus submitted successfully! We\'ll review it and activate your bonus within 24-48 hours.' };
    } catch (error) {
        console.error('Error submitting review bonus:', error);
        throw error;
    }
};