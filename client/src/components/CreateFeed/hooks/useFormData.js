import { useState, useCallback } from 'react';
import { initialValues } from '../constants/feedConstants';

export const useFormData = () => {
    const [formData, setFormData] = useState(initialValues);

    const handleInputChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        
        setFormData(prev => {
            if (name.includes('.')) {
                const copy = { ...prev };
                const pathArray = name.split('.');
                let current = copy;
                
                for (let i = 0; i < pathArray.length - 1; i++) {
                    current = current[pathArray[i]];
                }
                
                current[pathArray[pathArray.length - 1]] = type === 'checkbox' ? checked : value;
                return copy;
            }
            return {
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            };
        });
    }, []);

    return { formData, setFormData, handleInputChange };
};
