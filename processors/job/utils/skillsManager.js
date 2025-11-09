import fs from 'fs/promises';
import path from 'path';

export async function updateSkillsList(jobs) {
    try {
        // Extract valid skills (no special characters or numbers)
        const jobSkills = new Set();
        jobs.forEach(job => {
            if (Array.isArray(job.skills)) {
                job.skills.forEach(skill => {
                    const cleanSkill = cleanSkillName(skill);
                    if (cleanSkill) jobSkills.add(cleanSkill);
                });
            }
        });

        // Read and validate current skills
        const skillsFilePath = path.join(process.cwd(), 'client', 'src', 'data', 'skills.json');
        let currentSkills = { allSkills: [] };

        try {
            const currentSkillsData = await fs.readFile(skillsFilePath, 'utf8');
            // Remove any BOM or invalid characters
            const cleanData = currentSkillsData.replace(/^\uFEFF/, '').trim();
            currentSkills = JSON.parse(cleanData);
        } catch (error) {
            console.warn('Skills file not found or invalid, creating new one');
        }

        // Validate existing skills structure
        if (!Array.isArray(currentSkills.allSkills)) {
            currentSkills.allSkills = [];
        }

        // Convert current skills to Set for comparison
        const existingSkills = new Set(currentSkills.allSkills);
        
        // Add new valid skills
        const newSkills = Array.from(jobSkills)
            .filter(skill => !existingSkills.has(skill));
        
        if (newSkills.length === 0) {
            return false;
        }

        // Merge and sort all skills
        const updatedSkills = [...existingSkills, ...newSkills]
            .filter(skill => typeof skill === 'string' && skill.length > 0)
            .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

        // Ensure directory exists
        await fs.mkdir(path.dirname(skillsFilePath), { recursive: true });

        // Write updated skills
        await fs.writeFile(
            skillsFilePath,
            JSON.stringify({ allSkills: updatedSkills }, null, 2),
            'utf8'
        );

        console.log(`Added ${newSkills.length} new skills`);
        return true;

    } catch (error) {
        console.error('Failed to update skills list:', error);
        return false;
    }
}

function cleanSkillName(skill) {
    if (typeof skill !== 'string') return '';
    
    return skill
        .trim()
        .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remove zero-width spaces
        .replace(/[^\w\s\-\.]/g, '')           // Remove special chars except - and .
        .replace(/\s+/g, ' ')                  // Normalize spaces
        .trim();
}

// Helper function to extract skills from a single jobs.json file
export async function updateSkillsFromJobsFile(jobsFilePath) {
    try {
        const jobsData = await fs.readFile(jobsFilePath, 'utf8');
        const { jobs } = JSON.parse(jobsData);
        return await updateSkillsList(jobs);
    } catch (error) {
        console.error('Failed to process jobs file:', error);
        return false;
    }
}
