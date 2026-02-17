import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        console.log('1. Fetch NO PARAMS');
        try {
            const list1 = await pb.collection('productos').getList(1, 1);
            console.log('✅ OK (No params)');
        } catch (e) {
            console.error('❌ Failed (No params):', e.message);
        }

        console.log('2. Fetch SORT: -created');
        try {
            const list2 = await pb.collection('productos').getList(1, 1, { sort: '-created' });
            console.log('✅ OK (sort: -created)');
        } catch (e) {
            console.error('❌ Failed (sort: -created):', e.message);
        }

        console.log('3. Fetch SORT: -updated');
        try {
            const list3 = await pb.collection('productos').getList(1, 1, { sort: '-updated' });
            console.log('✅ OK (sort: -updated)');
        } catch (e) {
            console.error('❌ Failed (sort: -updated):', e.message);
        }

        console.log('4. Fetch SORT: created (ascending)');
        try {
            const list4 = await pb.collection('productos').getList(1, 1, { sort: 'created' });
            console.log('✅ OK (sort: created)');
        } catch (e) {
            console.error('❌ Failed (sort: created):', e.message);
        }

    } catch (e) {
        console.error('❌ Global Error:', e.message);
    }
}

main();
