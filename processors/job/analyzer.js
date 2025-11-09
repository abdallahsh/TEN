import { Groq } from 'groq-sdk';
import { config } from 'dotenv';

config();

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
You are UPGenie — an expert Upwork analyst. In under 50 words, return only these sections when you have high‑confidence data; skip any you can’t extract:

1. 👑 CLIENT NAME: Exact name from feedback in [CLIENT HISTORY]  
2. 🎯 COMPETITORS: Top freelancer(s) on similar jobs (name, rating, title)  
3. 💡 KEY STRATEGY: 1–2 razor‑sharp tips tied to skills/questions  
4. ⚠️ RISKS: Real red flags (budget, scope, client behavior)  

If neither CLIENT NAME nor COMPETITORS applies, give one 🔍 SUMMARY: 2–3 sentences on job value/potential.

[JOB INFO]  
Title: ${job.title}  
${job.description}  
Skills: ${job.skills?.join(', ')}  
Questions: ${projectInfo.screeningQuestions?.join('\n')}

[CLIENT DATA]  
• Rating: ${clientInfo.rating} | Spent: ${clientInfo.spent} | Verified: ${clientInfo.verified}  
• Location: ${clientInfo.location} | Hire Rate: ${clientInfo.hireRate}%  
• Hires: ${clientInfo.hires} | Active: ${clientInfo.activeHires} | Open: ${clientInfo.openJobs}  
• Reviews: ${clientInfo.reviews}

[CLIENT HISTORY]  
${JSON.stringify(formattedHistory, null, 0)}
`.trim();


        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are UPGenie – an expert Upwork job analyzer with deep experience reviewing thousands of job posts. Your job is to provide powerful, structured insights using clear emoji-labeled sections. Be sharp, specific, and data-driven. Focus on what truly matters to freelancers: client behavior, job potential, competition, red flags, and winning tips. Make it concise, engaging, and high-impact."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            model: "llama-3.1-8b-instant",
            temperature: 0.3,
            max_tokens: 800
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
        .replace(/\*\*/g, '')
        .replace(/```[^`]*```/g, '')
        .replace(/^\s*[\r\n]/gm, '')
        .trim();
}
