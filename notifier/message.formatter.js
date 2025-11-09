const TELEGRAM_MAX_LENGTH = 4096;
const DESCRIPTION_MAX_LENGTH = 2000;

class MessageFormatter {
    sanitizeDescription(text) {
        if (!text) return '';
        return text
            .replace(/#{1,6}\s/g, '') // Remove heading markers
            .replace(/\*\*/g, '') // Remove bold markers
            .replace(/---/g, '') // Remove horizontal rules
            .replace(/#{1,6}\s+/g, '') // Remove heading markers with spaces
            .replace(/\n{3,}/g, '\n\n') // Normalize multiple newlines
            .replace(/>\s?/g, '') // Remove blockquotes
            .replace(/([A-Z]+:)/g, '$1') // Keep colons in headings
            .replace(/•\s*/g, '• ') // Normalize bullet points
            .replace(/\[|\]/g, '') // Remove square brackets
            .replace(/\n\s*-\s+/g, '\n• ') // Convert dashes to bullet points
            .split('\n')
            .map(line => line.trim())
            .filter(line => line)
            .join('\n');
    }

    formatJobMessage(job, aiReport = null) {
        const sections = [];
        
        // Title and date
        sections.push(`<b>${this.escapeHtml(job.title)}</b>\n${job.postedDate || 'Just posted'}`);
        
        // Payment details and job duration
        const details = [];
        if (job.paymentDetails?.workType === 'Hourly') {
            const { min, max } = job.paymentDetails.price || {};
            if (min && max && min !== 'N/A' && max !== 'N/A') {
                details.push(`💰 <b>Rate:</b> ${min}-${max}/hr`);
            }
        } else if (job.paymentDetails?.price && job.paymentDetails.price !== 'N/A') {
            details.push(`💰 <b>Budget:</b> ${job.paymentDetails.price}`);
        }

        if (job.paymentDetails?.duration && job.paymentDetails.duration !== 'N/A') {
            const duration = job.paymentDetails.duration.split(' ').slice(0, 4).join(' ');
            if (duration) {
                details.push(`⏱ <b>Duration:</b> ${duration}`);
            }
        }

        // Add other job details
        if (job.projectType) details.push(`📋 <b>Type:</b> ${job.projectType}`);
        if (job.experienceLevel) details.push(`📊 <b>Level:</b> ${job.experienceLevel}`);
        if (job.requiredConnects) details.push(`🔗 <b>Connects:</b> ${job.requiredConnects}`);
        
        if (details.length) sections.push(details.join('\n'));

        // Skills
        if (job.skills?.length) {
            sections.push(`🎯 <b>Skills:</b> ${job.skills.join(' • ')}`);
        }

        // Client info - updated to filter N/A values
        if (job.client) {
            const clientInfo = [];
            if (job.client.rating && job.client.rating !== 'N/A') {
                const ratingStr = job.client.reviews && job.client.reviews !== 'N/A' 
                    ? `⭐ ${job.client.rating} (${job.client.reviews} reviews)`
                    : `⭐ ${job.client.rating}`;
                clientInfo.push(ratingStr);
            }

            if (job.client.jobStats?.totalSpent && job.client.jobStats.totalSpent !== 'N/A') {
                clientInfo.push(`💵 ${job.client.jobStats.totalSpent} spent`);
            }

            if (job.client.location?.country && job.client.location.country !== 'N/A') {
                clientInfo.push(`🌎 ${this.escapeHtml(job.client.location.country)}`);
            }
            
            if (clientInfo.length) sections.push(clientInfo.join(' • '));
        }

        // Description with collapsible blockquote
        if (job.description) {
            const cleanDesc = this.sanitizeDescription(job.description);
            sections.push(`📝 <b>About this job:</b>\n<blockquote expandable>${cleanDesc}</blockquote>`);
        }

        // AI Analysis with collapsible blockquote
        if (aiReport) {
            sections.push(`💫 <b>Genie Insights:</b>\n<blockquote expandable>${aiReport}</blockquote>`);
        }

        return this.truncateMessage(sections.join('\n\n'));
    }

    formatPaymentDetails(job) {
        const details = [];
        
        if (job.paymentDetails?.workType === 'Hourly') {
            const { min, max } = job.paymentDetails.price || {};
            if (min && max) {
                details.push(`💰 <b>Rate:</b> $${min}-${max}/hr`);
            }
        } else if (job.paymentDetails?.price) {
            details.push(`💰 <b>Budget:</b> ${job.paymentDetails.price}`);
        }

        return details;
    }

    formatClientInfo(client) {
        const info = [];
        
        if (!client) return info;

        if (client.rating) info.push(`⭐ ${client.rating}`);
        if (client.reviews) info.push(`(${client.reviews} reviews)`);
        if (client.jobStats?.totalSpent) info.push(`💵 ${client.jobStats.totalSpent} spent`);
        if (client.location?.country) info.push(`🌎 ${this.escapeHtml(client.location.country)}`);

        return info;
    }

    truncateMessage(text) {
        if (text.length <= TELEGRAM_MAX_LENGTH) return text;
        
        const sections = text.split('\n\n');
        const descIndex = sections.findIndex(s => s.startsWith('📝'));
        
        if (descIndex !== -1) {
            const excess = text.length - TELEGRAM_MAX_LENGTH + 100;
            sections[descIndex] = this.truncateSection(sections[descIndex], excess);
        }
        
        return sections.join('\n\n');
    }

    truncateSection(section, excess) {
        const lines = section.split('\n');
        const descLine = lines.findIndex(l => l.includes('<blockquote'));

        if (descLine !== -1) {
            const content = lines[descLine].match(/<blockquote.*?>(.*?)<\/blockquote>/);
            if (content) {
                const truncated = this.truncateText(content[1], content[1].length - excess);
                lines[descLine] = lines[descLine].replace(content[1], truncated);
            }
        }
        
        return lines.join('\n');
    }

    truncateText(text, maxLength) {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength - 3) + '...';
    }

    escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
}

export default new MessageFormatter();
