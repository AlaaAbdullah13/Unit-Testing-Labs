const { placeOrder } = require('./orderService');
const paymentService = require('./paymentService');
const emailService = require('./emailService');

// mocking the services
jest.mock('./paymentService');
jest.mock('./emailService');

describe('Order Service Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('valid order returns orderId and transactionId', async () => {
        paymentService.charge.mockResolvedValueOnce({ success: true, transactionId: 'test_txn_123' });
        emailService.sendOrderConfirmation.mockResolvedValueOnce({ sent: true });

        const result = await placeOrder('myUser', 'user@example.com', 100);

        expect(result).toHaveProperty('orderId');
        expect(result.transactionId).toBe('test_txn_123');
    });

    test('sendOrderConfirmation is called with the correct email and transactionId', async () => {
        paymentService.charge.mockResolvedValueOnce({ success: true, transactionId: 'test_txn_123' });
        emailService.sendOrderConfirmation.mockResolvedValueOnce({ sent: true });

        await placeOrder('myUser', 'user@example.com', 100);

        expect(emailService.sendOrderConfirmation).toHaveBeenCalledWith('user@example.com', 'test_txn_123');
    });

    test('amount of 0 throws Invalid amount and charge is never called', async () => {
        await expect(placeOrder('myUser', 'user@example.com', 0)).rejects.toThrow('Invalid amount');

        expect(paymentService.charge).not.toHaveBeenCalled();
    });

    test('payment failed throws Payment failed and sendOrderConfirmation is never called', async () => {
        paymentService.charge.mockResolvedValueOnce({ success: false });

        await expect(placeOrder('myUser', 'user@example.com', 100)).rejects.toThrow('Payment failed');

        expect(emailService.sendOrderConfirmation).not.toHaveBeenCalled();
    });

});
