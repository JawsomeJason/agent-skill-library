if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
