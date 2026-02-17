import PocketBase from 'pocketbase';

const pb = new PocketBase('http://localhost:8090');

async function main() {
    try {
        console.log('Health check...');
        const health = await pb.health.check();
        console.log('✅ Health:', health);

        console.log('Attempting auth...');
        await pb.admins.authWithPassword('admin@pos.local', 'admin123456');
        console.log('✅ Auth successful');

        console.log('Listing collections...');
        const collections = await pb.collections.getFullList();
        console.log('✅ Collections found:', collections.length);
        collections.forEach(c => console.log(` - ${c.name} (${c.id})`));

    } catch (e) {
        console.error('❌ Error:', e.message);
        console.error(JSON.stringify(e, null, 2));
    }
}

main();
