import { createHash } from '../../utils/hash.util.js';
import { analyzeJobWithAI } from '../analysis/ai.service.js';
import messageCache from './cache.service.js';
import monitor from '../../utils/monitor.util.js';

class MessageComposer {
    async composeMessage(job, feed) {
        const startTime = Date.now();
        const messageHash = createHash(job.url);

        try {
            const baseMessage = await this.createBaseMessage(job);
            const aiReport = feed.aiEnabled ? await analyzeJobWithAI(job) : null;
            const fullMessage = this.combineMessage(baseMessage, aiReport);

            await messageCache.cacheMessage(messageHash, {
                content: fullMessage,
                job: { url: job.url, title: job.title }
            });

            monitor.timing('message_composition', Date.now() - startTime);
            return messageHash;
        } catch (error) {
            monitor.error('message_composition_error', error);
            throw error;
        }
    }

    createBaseMessage(job) {
        const sections = [];
        
        // Add job title and date
        sections.push(`<b>${this.escapeHtml(job.title)}</b>\n${job.postedDate || 'Just posted'}`);

        // Add payment details
        const paymentSection = this.formatPaymentDetails(job.paymentDetails);
        if (paymentSection) sections.push(paymentSection);

        // Add job details
        const detailsSection = this.formatJobDetails(job);
        if (detailsSection) sections.push(detailsSection);

        // Add client info
        const clientSection = this.formatClientInfo(job.client);
        if (clientSection) sections.push(clientSection);

        // Add description
        if (job.description) {
            sections.push(`📝 <b>job description:</b>\n<blockquote>${this.truncateText(job.description, 2000)}</blockquote>`);
        }

        return sections.join('\n\n');
    }

    combineMessage(baseMessage, aiReport) {
        if (!aiReport) return baseMessage;
        return `${baseMessage}\n\n💫 <b>AI Insights:</b>\n${aiReport}`;
    }

    // ... helper methods (escapeHtml, formatPaymentDetails, etc.) ...
}

export default new MessageComposer();
