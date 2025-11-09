export const VALIDATION_MESSAGES = {
    REQUIRED_FIELD: 'This field is required',
    TITLE: {
        MIN_LENGTH: 'Title must be at least 3 characters long',
        MAX_LENGTH: 'Title cannot exceed 100 characters'
    },
    TITLE_PREFIX: {
        MIN_LENGTH: 'Title prefix must be at least 2 characters long',
        MAX_LENGTH: 'Title prefix cannot exceed 50 characters'
    },
    WEBHOOK_URL: {
        REQUIRED: 'Webhook URL is required when webhook is enabled',
        INVALID: 'Please enter a valid URL'
    },
    SKILLS: {
        REQUIRED: 'At least one required skill is needed',
        MAX_LIMIT: 'Cannot add more than 10 skills',
        DUPLICATE: 'This skill has already been added'
    },
    BUDGET: {
        MIN: 'Budget cannot be negative',
        MAX: 'Budget cannot exceed $1,000,000',
        INVALID_RANGE: 'Maximum budget must be greater than minimum budget'
    },
    HOURS_PER_WEEK: {
        MIN: 'Hours per week cannot be negative',
        MAX: 'Hours per week cannot exceed 168',
        INVALID_RANGE: 'Maximum hours must be greater than minimum hours'
    },
    CONNECTS: {
        MIN: 'Connects required cannot be negative',
        MAX: 'Connects required cannot exceed 100'
    },
    CLIENT: {
        MIN_RATING: 'Client rating must be between 1 and 5',
        MIN_JOBS: 'Minimum total jobs cannot be negative',
        SIGNUP_DATE: 'Client signup date cannot be in the future'
    }
}; 