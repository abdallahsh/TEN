import { useState, useEffect } from 'react';

export const useEditMode = (setFormData) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const [feedId, setFeedId] = useState(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const mode = params.get('mode');
        const feedData = params.get('feedData');

        if (mode === 'edit' && feedData) {
            try {
                const decodedFeed = JSON.parse(decodeURIComponent(feedData));
                setIsEditMode(true);
                setFeedId(decodedFeed._id);
                setFormData(prev => ({
                    ...prev,
                    ...decodedFeed
                }));
            } catch (error) {
                console.error('Error parsing feed data:', error);
            }
        }
    }, [setFormData]);

    return { isEditMode, feedId };
};
