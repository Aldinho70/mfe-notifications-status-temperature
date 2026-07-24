import ApiService from './apiService.js';
import { getRangeLast8Hours } from '../utils/parsed_date_time.js';

export default class NotificationsService {
    constructor() {
        this.notifications = [];
        this.ApiService = new ApiService('http://ws4cjdg.com/JDigitalReportsV2/src/api/routes/utils/');
    }

    async getNotifications() {
        const range_date = getRangeLast8Hours();
        return await this.ApiService.post('/getQuery.php', {
            query: `SELECT * 
                    FROM notifications 
                    WHERE 
                        Date BETWEEN '${range_date.from}' AND '${range_date.to}' 
                    ORDER BY Date DESC`
        });
    }

    async getNotificationsSummaryByUnit() {
        const range_date = getRangeLast8Hours();
        return await this.ApiService.post('/getQuery.php', {
            query: `SELECT unit_id, COUNT(*) AS total_notifications
                    FROM notifications
                    WHERE 
                        Date BETWEEN '${range_date.from}' AND '${range_date.to}'
                    GROUP BY unit_id
                    ORDER BY total_notifications DESC`
        });
    }

    async getNotificationsByUnit( unit_id ) {
        const range_date = getRangeLast8Hours();
        return await this.ApiService.post('/getQuery.php', {
            query: `SELECT *
                    FROM notifications
                    WHERE unit_id = ${unit_id} AND Date BETWEEN '${range_date.from}' AND '${range_date.to}'
                    ORDER BY Date DESC`
        });
    }

    
}