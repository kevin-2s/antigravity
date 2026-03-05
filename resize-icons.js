const Jimp = require('jimp');
const path = require('path');
const fs = require('fs');

const SRC_IMAGE = path.join(__dirname, 'src/assets/images/hero.png');
const ANDROID_RES_DIR = path.join(__dirname, 'android/app/src/main/res');

const SIZES = {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
};

async function generateIcons() {
    if (!fs.existsSync(SRC_IMAGE)) {
        console.error('Source image not found:', SRC_IMAGE);
        return;
    }
    const image = await Jimp.read(SRC_IMAGE);

    for (const [folder, size] of Object.entries(SIZES)) {
        const targetDir = path.join(ANDROID_RES_DIR, folder);
        if (!fs.existsSync(targetDir)) {
            fs.mkdirSync(targetDir, { recursive: true });
        }

        // Resize image to size x size
        const resized = image.clone().resize(size, size);

        // Save as ic_launcher.png and ic_launcher_round.png
        resized.write(path.join(targetDir, 'ic_launcher.png'));

        // Circular mask equivalent
        const roundImage = resized.clone().circle();
        roundImage.write(path.join(targetDir, 'ic_launcher_round.png'));

        console.log(`Generated icons for ${folder} (${size}x${size})`);
    }
}

generateIcons().catch(console.error);
