// import { mapUnits } from "./src/service/guzman.js";
// import { initMap, getLocationsOfUnits } from "./src/components/components/Maps/Maps.js";

import { TOKEN_WIALON } from "./src/config/wialon.config.js";
import { GROUPS_FILTER } from "./src/config/guzman.config.js";
import NotificationsService from "./src/service/notifications_service.js";
import { Notifications } from "./src/components/Notifications/Notifications.js";
import { showLoader, hideLoader } from "./src/components/components/Loader/Loader.js";

const notificationsService = new NotificationsService();
const hour = 24;

$(async () => {
    const initWialon = async () => {
        try {
            showLoader();
            await WialonService.login(TOKEN_WIALON);
            await WialonService.loadGroupsWithUnits(GROUPS_FILTER);

            const notifications = await notificationsService.getNotifications( hour, 'attendNotifications' );
            Notifications(notifications);
            hideLoader();

        } catch (err) {
            console.error(err);
        }
    };
    
    const relouder = async () => {
        try {
            console.log('Recargando informacion');
            
            const notifications = await notificationsService.getNotifications( hour, 'attendNotifications' );
            Notifications(notifications);
            hideLoader();

        } catch (err) {
            console.error(err);
        }
    };

    await initWialon();

    // // Repetir cada 50 segundos
    setInterval(relouder, 5 * 60 * 1000);
})