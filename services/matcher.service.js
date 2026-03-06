import { parseTotalSpent, parseHireRate, parsePostedJobs, parseHires } from '../utils/parsers.js';

class MatcherService {
    matchJobWithFeed(job, feed) {
        try {
            // Validate inputs
            if (!job || !feed?.jobFilter) {
                return false;
            }

            const filter = feed.jobFilter;

            // Required Skills Match - improved with partial matching
            const hasRequiredSkills = !filter.requiredSkills?.length || 
                filter.requiredSkills.every(skill => 
                    job.skills?.some(jobSkill => 
                        jobSkill.toLowerCase().includes(skill.toLowerCase()) ||
                        skill.toLowerCase().includes(jobSkill.toLowerCase())
                    )
                );

            // Excluded Skills Check - improved with partial matching
            const hasNoExcludedSkills = !filter.excludedSkills?.length ||
                !job.skills?.some(skill =>
                    filter.excludedSkills.some(excluded =>
                        skill.toLowerCase().includes(excluded.toLowerCase()) ||
                        excluded.toLowerCase().includes(skill.toLowerCase())
                    )
                );

            // Experience Level Match - improved
            const experienceLevelMatch = !filter.experienceLevel || 
                job.experienceLevel?.toLowerCase() === filter.experienceLevel?.toLowerCase();

            // Payment Details Match - improved with duration
            const workTypeMatch = !filter.paymentDetails?.workType ||
                filter.paymentDetails.workType === "Both Fixed and Hourly" ||
                job.paymentDetails?.workType === filter.paymentDetails.workType;

            const durationMatch = !filter.paymentDetails?.duration || 
                job.paymentDetails?.duration?.toLowerCase().includes(filter.paymentDetails.duration.toLowerCase());

            // Budget Match - improved error handling
            let budgetMatch = true;
            const budget = filter.budget;
            if (job.paymentDetails?.workType === "Hourly" && budget?.hourlyRate) {
                const jobMin = parseFloat(job.paymentDetails.price?.min?.replace('$', '') || 0);
                const jobMax = parseFloat(job.paymentDetails.price?.max?.replace('$', '') || 0);
                const minRate = parseFloat(budget.hourlyRate.min) || 0;
                const maxRate = parseFloat(budget.hourlyRate.max) || Infinity;
                budgetMatch = (jobMax >= minRate) && (maxRate === 0 || jobMin <= maxRate);
            } else if (job.paymentDetails?.workType === "Fixed-price" && budget?.fixedPrice) {
                const price = parseFloat(job.paymentDetails.price) || 0;
                const minPrice = parseFloat(budget.fixedPrice.min) || 0;
                const maxPrice = parseFloat(budget.fixedPrice.max) || Infinity;
                budgetMatch = (price >= minPrice) && (maxPrice === 0 || price <= maxPrice);
            }

            // Hours per week match
            const hoursMatch = !filter.hoursPerWeek || 
                             job.hoursPerWeek === filter.hoursPerWeek;

            // Connects required match
            const connectsMatch = !filter.connectsRequired?.max || 
                                (job.connects <= filter.connectsRequired.max &&
                                 job.connects >= (filter.connectsRequired.min || 0));

            // Project Type Match
            const projectTypeMatch = !filter.projectType || job.projectType === filter.projectType;

            // Keywords Match
            const keywordsMatch = !filter.keywords?.length || 
                filter.keywords.some(keyword => 
                    (job.title + ' ' + job.description)?.toLowerCase().includes(keyword.toLowerCase())
                );

            // Client Preferences Match - improved N/A handling
            const prefs = filter.clientPreferences || {};
            const clientStats = job.client?.jobStats || {};
            const clientMatch = (
                (!prefs.minRating || job.client?.rating === 'N/A' || 
                    (parseFloat(job.client?.rating || 0) >= prefs.minRating)) &&
                (!prefs.minReviews || job.client?.reviews === 'N/A' ||
                    (parseInt(job.client?.reviews || 0) >= prefs.minReviews)) &&
                (!prefs.minTotalSpent || clientStats.totalSpent === 'N/A' ||
                    (parseTotalSpent(clientStats.totalSpent) >= prefs.minTotalSpent)) &&
                (!prefs.minHireRate || clientStats.jobDetails === 'N/A' ||
                    (parseHireRate(clientStats.jobDetails) >= prefs.minHireRate)) &&
                (!prefs.minTotalJobs || (parsePostedJobs(clientStats.jobDetails) >= prefs.minTotalJobs)) &&
                (!prefs.minTotalHires || (parseHires(clientStats.jobDetails) >= prefs.minTotalHires)) &&
                (!prefs.maxSignupDate || new Date(job.client?.memberSince) <= new Date(prefs.maxSignupDate)) &&
                (!prefs.paymentVerified || job.client?.paymentVerified === true) &&
                this.matchLocation(job, prefs)
            );

            return feed.strictMode ? 
                (hasRequiredSkills && hasNoExcludedSkills && experienceLevelMatch && 
                 projectTypeMatch && workTypeMatch && durationMatch && budgetMatch && 
                 clientMatch && hoursMatch && connectsMatch && keywordsMatch) :
                (hasNoExcludedSkills && this.matchBasicCriteria(job, filter));

        } catch (error) {
            console.error('Error in matchJobWithFeed:', error);
            return false;
        }
    }

    matchLocation(job, prefs) {
        try {
            if (!job?.client?.location?.country) return true;
            const country = job.client.location.country.toLowerCase();
            const hasPreferredLocation = !prefs.preferredLocations?.length || 
                    prefs.preferredLocations.some(loc => 
                        country === loc.toLowerCase() ||
                        this.matchCountryCode(country, loc.toLowerCase())
                    );
            const hasNoExcludedLocation = !prefs.excludedLocations?.length || 
                    !prefs.excludedLocations.some(loc => 
                        country === loc.toLowerCase() ||
                        this.matchCountryCode(country, loc.toLowerCase())
                    );

            return hasPreferredLocation && hasNoExcludedLocation;
        } catch (error) {
            console.error('Error in matchLocation:', error);
            return true;
        }
    }

    matchCountryCode(country, location) {
        const countryCodes = {
            'gbr': 'united kingdom',
            'usa': 'united states',
            'uae': 'united arab emirates'
            // Add more as needed
        };
        return countryCodes[country] === location || 
               countryCodes[location] === country;
    }

    matchBasicCriteria(job, filter) {
        // Non-strict mode matching with basic requirements
        const hasNoExcludedSkills = !filter.excludedSkills?.length || 
            !job.skills?.some(skill =>
                filter.excludedSkills.some(excluded =>
                    skill.toLowerCase().includes(excluded.toLowerCase())
                )
            );

        const keywordsMatch = !filter.keywords?.length || 
            filter.keywords.some(keyword => 
                (job.title + ' ' + job.description)?.toLowerCase().includes(keyword.toLowerCase())
            );

        const budgetMatch = this.matchBudgetBasic(job, filter.budget);
        const clientMatch = this.matchClientPreferencesBasic(job, filter.clientPreferences);

        return hasNoExcludedSkills && keywordsMatch && budgetMatch && clientMatch;
    }

    matchBudgetBasic(job, budget) {
        if (!budget) return true;
        // Simple budget check for non-strict mode
        if (job.paymentDetails?.workType === "Hourly" && budget.hourlyRate?.min) {
            return parseFloat(job.paymentDetails.price?.min || 0) >= parseFloat(budget.hourlyRate.min);
        }
        return true;
    }

    matchClientPreferencesBasic(job, prefs) {
        if (!prefs) return true;
        return (!prefs.paymentVerified || job.client?.paymentVerified === true) &&
               (!prefs.minRating || (parseFloat(job.client?.rating || 0) >= prefs.minRating));
    }
}

export default new MatcherService();
