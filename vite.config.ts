import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import Client from 'ssh2-sftp-client';
import tailwindcss from '@tailwindcss/vite'

import path, { resolve } from 'path';

const sftpUploadPlugin = () => {
  return {
    name: 'vite-plugin-sftp-upload',
    async closeBundle() {
      console.log('Build complete! Connecting to SFTP server...');
      const sftp = new Client();

      try {
        await sftp.connect({
          host: '34.21.213.79',
          port: 22,
          username: 'www-data',
          password: '#awse488@'
        });

        console.log('Connected to SFTP. Clearing remote folder and uploading new files...');

        const remotePath = '/www/skioo.xyz/';
        const localPath = path.resolve(__dirname, 'srv');

        // Check if the directory exists, delete it recursively if it does, then recreate it
        const dirExists = await sftp.exists(remotePath);

        if (!dirExists) {
          await sftp.mkdir(remotePath, true);
        } else {
          const items = await sftp.list(remotePath);

          for (const item of items) {
            if (item.name === 'imgs') continue; // Keep the img folder

            const fullPath = `${remotePath}/${item.name}`;

            if (item.type === 'd') {
              await sftp.rmdir(fullPath, true); // Delete directory recursively
            } else {
              await sftp.delete(fullPath); // Delete file
            }
          }
        }

        // --- NEW PROGRESS TRACKING LOGIC ---
        // Hook into the 'upload' event emitted by ssh2-sftp-client
        sftp.on('upload', info => {
          // Format the path so it doesn't clutter the terminal with long absolute directories
          const cleanPath = info.source.replace(localPath, '').replace(/^[/\\]/, '');
          console.log(`\x1b[96m⚡︎\x1b[0m ${cleanPath}`);
        });

        // Upload the new build files
        await sftp.uploadDir(localPath, remotePath);

        console.log('\x1b[92m⚝ SITE DEPLOYED \x1b[0m');

      } catch (err) {
        console.error('\n❌ SFTP Upload failed:', err);
      } finally {
        // Close the SFTP connection
        sftp.end();
      }
    }
  };
};

export default defineConfig({
  plugins: [
    solid(),
    sftpUploadPlugin(),
    tailwindcss(),
  ],

  build: {
    outDir: 'srv/',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
      output: {
        entryFileNames: `assets/[name]r2x.js`,
        chunkFileNames: `assets/[name]r2x.js`,
        assetFileNames: `assets/[name]r2x.[ext]`,
      },
    },
  }
})