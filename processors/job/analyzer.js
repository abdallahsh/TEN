import { Groq } from 'groq-sdk';
import { config } from 'dotenv';

config();

const GROQ_MODEL = process.env.GROQ_MODEL_NAME || 'llama-3.3-70b-versatile';

let groq;
try {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
} catch (error) {
    console.error('Failed to initialize Groq:', error);
    groq = null;
}

export async function analyzeJobWithAI(job) {
    try {
        if (!groq) throw new Error('Groq client not initialized');

        // Extract client info from job data
        const clientInfo = {
            rating: job.client?.rating || 'N/A',
            spent: job.client?.jobStats?.totalSpent || '0',
            hires: job.client?.jobStats?.hires?.split(',')[0] || '0',
            location: job.client?.location?.country || 'Unknown',
            verified: job.client?.paymentVerified ? '✓ Verified' : '✗ Unverified',
            totalJobs: job.client?.jobStats?.postedJobs?.split(' ')[0] || '0',
            hireRate: job.client?.jobStats?.jobDetails?.split('%')[0] || '0',
            feedback: job.client?.feedback || [],
            reviews: job.client?.reviews || 'N/A',
            activeHires: job.client?.jobStats?.activeHires || '0',
            openJobs: job.client?.jobStats?.openJobs || '0'
        };

        const projectInfo = {
            connects: parseInt(job.requiredConnects || '0'),
            type: job.projectType || 'Unknown',
            duration: job.paymentDetails?.duration?.split(' ')[0] || 'Unknown',
            budget: job.paymentDetails?.price || 'Not specified',
            workType: job.paymentDetails?.workType || 'Unknown',
            screeningQuestions: job.screeningQuestions || [],
        };

        // Format client history
        const formattedHistory = (job.clientHistory || []).map(h => ({
            title: h.jobTitle,
            freelancer: h.freelancer?.name || 'Unknown',
            rating: h.freelancer?.rating || 'N/A',
            feedback: h.client?.feedback || 'No feedback',
            payment: h.payment,
            dates: h.dates
        }));

        const prompt = `
UPGenie Analysis - Be extremely concise. Only include sections where you can extract accurate, high-confidence data from client history and freelancer feedback. Skip any section entirely if data is unknown, speculative, or not found. Do not output phrases like 'Not available', 'N/A', or 'unknown'.

Only include the following headings if you have real data for them:
👑 CLIENT NAME
🎯 COMPETITORS
💡 KEY INSIGHTS
⚠️ RISKS
🏆 WIN STRATEGY
✍️ PROPOSAL

If none of the above headings can be populated, provide a 🔍 SUMMARY: 1-2 sentences on job potential based on available data.

[JOB INFO]
Title: ${job.title}
Description: ${job.description.substring(0, 200)}...
Skills: ${job.skills?.join(', ')}
Questions: ${projectInfo.screeningQuestions?.slice(0, 3).join('; ')}

[CLIENT DATA]
Rating: ${clientInfo.rating} | Spent: ${clientInfo.spent} | Hire Rate: ${clientInfo.hireRate}%
Hires: ${clientInfo.hires} | Reviews: ${clientInfo.reviews}

[CLIENT HISTORY]
${JSON.stringify(formattedHistory, null, 0)}
`.trim();


        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are UPGenie – an expert Upwork job analyzer. Be extremely concise. Focus on critical insights from client history and freelancer feedback. Provide sharp, data-driven analysis with no fluff. Use clear emoji-labeled sections."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            model: GROQ_MODEL,
            temperature: 0.0,
            max_tokens: 600
        });

        const analysis = completion.choices[0]?.message?.content;
        if (!analysis) throw new Error('Empty AI response');

        return sanitizeResponse(analysis);

    } catch (error) {
        console.error('AI analysis failed:', error.message);
        return null;
    }
}

function sanitizeResponse(text) {
    return text
        .replace(/\*\*/g, '')                    // remove markdown bold
        .replace(/```[^`]*```/g, '')               // strip code blocks
        .split('\n')                              // drop empty or placeholder lines
        .map(l => l.trim())
        .filter(l => l && !/Not available|N\/A|nan/i.test(l))
        .join('\n')
        .trim();
}
