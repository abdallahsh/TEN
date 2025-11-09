export const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export const saveToFile = async (data, filename) => {
  try {
    const fs = await import('fs/promises');
    const path = await import('path');
    const { fileURLToPath } = await import('url');

    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const outputPath = path.join(__dirname, '../data', filename);
    
    // Create directory if it doesn't exist
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    
    await fs.writeFile(
      outputPath,
      JSON.stringify(data, null, 2),
      'utf8'
    );
    
    console.log(`Data saved to: ${outputPath}`);
  } catch (error) {
    console.error(`Failed to save file ${filename}:`, error);
    throw error;
  }
};
