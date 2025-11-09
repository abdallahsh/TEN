export function parseTotalSpent(spent) {
    if (!spent) return 0;
    const amount = parseFloat(spent.replace(/[^0-9.]/g, ''));
    return spent.includes('K') ? amount * 1000 : 
           spent.includes('M') ? amount * 1000000 : amount;
}

export function parseHireRate(details) {
    if (!details) return 0;
    const match = details.match(/(\d+)%/);
    return match ? parseInt(match[1]) : 0;
}

export function parsePostedJobs(posted) {
    if (!posted) return 0;
    const match = posted.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
}

export function parseHires(hires) {
    if (!hires) return 0;
    const match = hires.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
}
