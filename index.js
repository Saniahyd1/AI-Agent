import OpenAI from 'openai'
import dotenv from 'dotenv';

dotenv.config();

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// 1. Define the weather function
function getWeatherDetails(city = '') {

    if (city.toLowerCase() === 'hyderabad') return '18°C';
    if (city.toLowerCase() === 'mumbai') return '20°C';
    if (city.toLowerCase() === 'kerala') return '30°C';
    if (city.toLowerCase() === 'tamil nadu') return '32°C';
    if (city.toLowerCase() === 'delhi') return '8°C';

    return 'Weather information not available for this city.';
}

// 2. Define the function tool
const tools = [
    {
        type: 'function',
        name: 'getWeatherDetails',
        description: 'Get the weather temperature for a given city.',
        parameters: {
            type: 'object',
            properties: {
                city: {
                    type: 'string',
                    description: 'Name of the city'
                }
            },
            required: ['city'],
            additionalProperties: false
        },
        strict: true
    }
];

// 3. Ask the AI a question
async function main() {

    const response = await client.responses.create({
        model: 'gpt-5.5',
        input: 'What is the weather in mumbai?',
        tools: tools
    });

    // 4. Check whether AI requested a function call
    for (const item of response.output) {

        if (item.type === 'function_call' &&
            item.name === 'getWeatherDetails') {

            const args = JSON.parse(item.arguments);

            // 5. Execute our JavaScript function
            const result = getWeatherDetails(args.city);

            console.log('Function Result:', result);

            // 6. Send the function result back to AI
            const finalResponse = await client.responses.create({
                model: 'gpt-5.5',
                previous_response_id: response.id,
                input: [
                    {
                        type: 'function_call_output',
                        call_id: item.call_id,
                        output: result
                    }
                ],
                tools: tools
            });

            // 7. Display AI's final answer
            console.log(finalResponse.output_text);
        }
    }
}

main();
