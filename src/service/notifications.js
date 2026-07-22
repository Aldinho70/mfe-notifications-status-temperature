import ApiService from './apiService.js';

export default class NotificationsService {
    constructor() {
        this.notifications = [];
        this.ApiService = new ApiService('http://ws4cjdg.com/JDigitalReportsV2/src/api/routes/utils/');
    }

    async getNotifications() {
        return await this.ApiService.post('/getQuery.php', {
            query: "SELECT * FROM notifications WHERE Date BETWEEN '2026-07-21 07:00:00' AND '2026-07-21 12:00:00'"
        });
    }
}