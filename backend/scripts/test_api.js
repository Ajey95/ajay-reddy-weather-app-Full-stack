const BASE_URL = 'http://localhost:5000/api';
let createdHistoryId = '';

const runTest = async (name, method, url, data = null, params = null, expectedStatus = 200) => {
    try {
        console.log(`\n--- Testing: ${name} ---`);

        const fullUrl = new URL(`${BASE_URL}${url}`);
        if (params) {
            Object.keys(params).forEach(key => fullUrl.searchParams.append(key, params[key]));
        }

        console.log(`fetching ${fullUrl.toString()}...`);

        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(fullUrl.toString(), options);
        console.log(`status: ${response.status}`);

        if (method === 'GET' && url.includes('export')) {
            if (response.status === expectedStatus) {
                console.log(`✅ Success (${response.status})`);
                console.log(`Creating export file... Content/Type: ${response.headers.get('content-type')}`);
                const text = await response.text();
                return text;
            }
        }

        if (response.status !== expectedStatus) {
            console.log(`❌ Failed: Available ${response.status} (Expected ${expectedStatus})`);
            // Clone response to safely read logic multiple times if needed, or just read text once
            try {
                const text = await response.text();
                try {
                    const json = JSON.parse(text);
                    console.log('Data:', json);
                } catch {
                    console.log('Response:', text);
                }
            } catch (e) {
                console.log('Could not read error body');
            }
            return null;
        }

        // Handles success cases (even for 404 if expected)
        if (expectedStatus >= 400) {
            console.log(`✅ Success (Got expected ${response.status})`);
            const text = await response.text();
            try {
                const json = JSON.parse(text);
                console.log('Data:', json);
            } catch {
                console.log('Response:', text);
            }
            return { status: response.status };
        }

        const resData = await response.json();
        console.log(`✅ Success (${response.status})`);
        // console.log('Response:', JSON.stringify(resData).substring(0, 150) + '...');
        if (resData) console.log('Response Keys:', Object.keys(resData));

        return resData;

    } catch (error) {
        console.log(`❌ Failed: ${error.message}`);
        return null;
    }
};

const main = async () => {
    try {
        console.log('Starting API Tests...');

        // 1. Weather API
        await runTest('Get Weather (London)', 'GET', '/weather/London');
        await runTest('Get Weather (Coordinates: 40.71,-74.00)', 'GET', '/weather/40.71,-74.00'); // NYC

        // Historical Search & Verification
        const historicalDate = '2023-01-01';
        const histRes = await runTest(`Get Weather (Historical: London ${historicalDate})`, 'GET', `/weather/London?date=${historicalDate}`);

        // Check if history was saved with correct date
        const histSaveRes = await runTest('Save Historical Search', 'POST', '/history', {
            location: 'London',
            temperature: histRes.temperature,
            condition: histRes.condition,
            searchType: 'Historical',
            date: historicalDate
        }, null, 201);

        if (histSaveRes && histSaveRes.date) {
            const savedDate = new Date(histSaveRes.date).toISOString().split('T')[0];
            if (savedDate === historicalDate) {
                console.log('✅ Verified: History saved with correct historical date.');
            } else {
                console.log(`❌ Failed: History saved date ${savedDate} does not match ${historicalDate}`);
            }
        }

        // Test Today's Date (Should use Forecast API, not Archive)
        const today = new Date().toISOString().split('T')[0];
        await runTest(`Get Weather (Today: ${today})`, 'GET', `/weather/London?date=${today}`);

        await runTest('Get Weather (Zip: 90210)', 'GET', '/weather/90210'); // Beverly Hills
        await runTest('Get Weather (Edge Case: Special Chars)', 'GET', '/weather/San%20Francisco');
        await runTest('Get Weather (Edge Case: Injection Attempt)', 'GET', '/weather/\' OR 1=1 --', null, null, 404);
        await runTest('Get Weather (Invalid City)', 'GET', '/weather/InvalidCityName123', null, null, 404);

        // 2. Summary API
        await runTest('Generate AI Summary', 'POST', '/summary', {
            location: 'London',
            temperature: 15,
            condition: 'Cloudy',
            humidity: 82,
            windSpeed: 12,
            isDay: 1
        });

        // 3. Media API
        await runTest('Get Media (London - Day)', 'GET', '/media/London', null, {
            lat: 51.5,
            lon: -0.12,
            condition: 'Cloudy',
            isDay: '1',
            period: 'afternoon'
        });
        // Test fallback
        await runTest('Get Media (No Coords)', 'GET', '/media/UnknownPlace');

        // 4. History API
        // 4.1 Create
        const newHistory = await runTest('Add History Item', 'POST', '/history', {
            location: 'Test City',
            temperature: 25,
            condition: 'Sunny',
            searchType: 'Test'
        }, null, 201);

        if (newHistory && newHistory._id) {
            createdHistoryId = newHistory._id;

            // 4.2 Read All
            await runTest('Get All History', 'GET', '/history');

            // 4.3 Update Note
            await runTest('Update History Note', 'PUT', `/history/${createdHistoryId}`, {
                note: 'This is a test note'
            });

            // 4.4 Export JSON
            await runTest('Export History (JSON)', 'GET', '/history/export?format=json');

            // 4.5 Export CSV
            await runTest('Export History (CSV)', 'GET', '/history/export?format=csv');

            // 4.6 Delete
            await runTest('Delete History Item', 'DELETE', `/history/${createdHistoryId}`);
        }

        // 5. Admin API
        await runTest('Get Admin Config', 'GET', '/admin/config');
        await runTest('Get Admin Users', 'GET', '/admin/users');
        await runTest('Get Admin Logs', 'GET', '/admin/logs');

        console.log('\nAll Tests Completed.');
    } catch (err) {
        console.error('Test Script Crashed:', err);
    }
};

main();
