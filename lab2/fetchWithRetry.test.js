const { fetchWithRetry } = require('./fetchWithRetry');
const apiClient = require('./apiClient');

jest.mock('./apiClient');

describe('Fetch With Retry Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('first attempt succeeds', async () => {
        apiClient.getData.mockResolvedValueOnce({ id: 100 });

        const result = await fetchWithRetry('http://myapi.com/data');

        expect(result).toEqual({ id: 100 });
        expect(apiClient.getData).toHaveBeenCalledTimes(1);
    });

    test('first fails, second succeeds', async () => {
        apiClient.getData
            .mockRejectedValueOnce(new Error('Network error'))
            .mockResolvedValueOnce({ id: 200 });

        const result = await fetchWithRetry('http://myapi.com/data');

        expect(result).toEqual({ id: 200 });
        expect(apiClient.getData).toHaveBeenCalledTimes(2);
    });

    test('all 3 fail throws error after 3 tries', async () => {
        apiClient.getData
            .mockRejectedValueOnce(new Error('error 1'))
            .mockRejectedValueOnce(new Error('error 2'))
            .mockRejectedValueOnce(new Error('error 3'));

        await expect(fetchWithRetry('http://myapi.com/data')).rejects.toThrow('Failed after 3 attempts: error 3');

        expect(apiClient.getData).toHaveBeenCalledTimes(3);
    });

    test('maxRetries = 1 throws after 1 try', async () => {
        apiClient.getData.mockRejectedValueOnce(new Error('timeout'));

        await expect(fetchWithRetry('http://myapi.com/data', 1)).rejects.toThrow('Failed after 1 attempts: timeout');

        expect(apiClient.getData).toHaveBeenCalledTimes(1);
    });
});
