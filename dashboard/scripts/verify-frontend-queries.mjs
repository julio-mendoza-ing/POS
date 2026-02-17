import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        // Authenticate as a normal user if possible to simulate real scenario? 
        // Or just Admin for now to check data existence.
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        console.log('------------------------------------------------');
        console.log('TESTING CATEGORIAS FETCH');
        try {
            const cats = await pb.collection('categorias').getFullList({ sort: 'nombre' });
            console.log(`✅ Success. Count: ${cats.length}`);
            cats.forEach(c => console.log(`   - ${c.id}: ${c.nombre}`));
        } catch (e) {
            console.error('❌ Failed fetching categorias:', e.message);
        }

        console.log('------------------------------------------------');
        console.log('TESTING PRODUCTOS FETCH');
        try {
            const prods = await pb.collection('productos').getFullList({
                sort: '-created',
                expand: 'categoria'
            });
            console.log(`✅ Success. Count: ${prods.length}`);
            console.log(`✅ Success. Count: ${prods.length}`);
            if (prods.length > 0) {
                const first = prods[0];
                const catName = first.expand?.categoria?.nombre || 'N/A';
                console.log(`   - First Item: ${first.id}: ${first.nombre} (Cat: ${catName})`);
            }
        } catch (e) {
            console.error('❌ Failed fetching productos:', e.message);
            if (e.originalError) console.log(e.originalError);
        }
        console.log('------------------------------------------------');

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
