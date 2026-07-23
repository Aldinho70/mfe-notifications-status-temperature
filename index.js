// import { mapUnits } from "./src/service/guzman.js";
// import { TOKEN_WIALON } from "./src/config/wialon.config.js";
// import { GROUPS_FILTER } from "./src/config/guzman.config.js";
// import { initMap, getLocationsOfUnits } from "./src/components/components/Maps/Maps.js";

import { showLoader, hideLoader } from "./src/components/components/Loader/Loader.js";
import { Notifications } from "./src/components/Notifications/Notifications.js";
import NotificationsService from "./src/service/notifications_service.js";

const notificationsService = new NotificationsService();

$(async () => {
    const initWialon = async () => {
        try {
            // showLoader();
            const notifications = await notificationsService.getNotifications();
            console.log( notifications );
            if( notifications?.mensaje?.length > 0 ) {
                Notifications(notifications);
                hideLoader();
            }

            const notificationsAgruped = await notificationsService.getNotificationsSummaryByUnit();
            console.log( notificationsAgruped );
            
            
            // await WialonService.login(TOKEN_WIALON);

            // const groups_with_units = await WialonService.loadGroupsWithUnits(GROUPS_FILTER);
            // mapUnits( groups_with_units );
            
        } catch (err) {
            console.error(err);
        }
    };
    
    const relouder = async () => {
        try {
            console.log('Recargando informacion');
            
            const notifications = await notificationsService.getNotifications();
            console.log( notifications );
            if( notifications?.mensaje?.length > 0 ) {
                Notifications(notifications);
                // hideLoader();
            }

        } catch (err) {
            console.error(err);
        }
    };

    await initWialon();

    // // Repetir cada 50 segundos
    setInterval(relouder, 50 * 1000);
})