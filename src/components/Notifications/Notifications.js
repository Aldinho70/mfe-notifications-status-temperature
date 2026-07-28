import NotificationsService from "../../service/notifications_service.js";
import { NotificationsSummary } from "./NotificationsSummary/NotificationsSummary.js";

const notificationsService = new NotificationsService();

export const Notifications = (notifications = {}, options = {}) => {
    const mensajes = notifications.mensaje || [];
    const itemsPerPage = options.itemsPerPage || 9;
    let currentPage = 1;
    const totalPages = Math.ceil(mensajes.length / itemsPerPage) || 1;

    // Montaje: se crea UNA sola vez (mismo patrón que ya corregimos en Notifications)
    if ($("#notifications-root").length === 0) {
        $("body").append(`
            <div id="notifications-root" class="container-fluid px-3 px-md-4 py-2">
                <div id="banner-root" class="notifications-toolbar d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 mb-3">
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <div class="notifications-badge">
                            <i class="bi bi-bell-fill"></i>
                        </div>
                        <div>
                            <h5 class="mb-0 text-dark fw-semibold">Centro de alertas</h5>
                            <small class="text-muted">Monitoreo en tiempo real de temperatura y estado</small>
                        </div>
                    </div>

                    <div class="btn-group flex-wrap gap-2" role="group" id="notifications-filters" aria-label="Filtros de notificaciones">
                        <button class="btn btn-sm notifications-filter-btn active" data-filter="all" id="btn-all-notifications">
                            <i class="bi bi-grid-fill me-1"></i>Todas
                        </button>
                        <button class="btn btn-sm notifications-filter-btn active" data-filter="all" id="btn-summary-notifications">
                            <i class="bi bi-truck me-1"></i>Agrupar por unidad
                        </button>
                    </div>

                    <nav id="notifications-pagination" class="d-flex justify-content-center flex-grow-1 flex-md-grow-0"></nav>
                </div>
            </div>
        `);
    }

    if ($("#notifications-container").length === 0) {
        $("#notifications-root").append(`
            <div id="notifications-container" class="row g-3 notifications-scroll align-items-stretch"></div>
        `);
    }

    const renderEmptyState = () => {
        const $container = $("#notifications-container").empty();

        $container.append(`
            <div class="col-12">
                <div class="card border-0 shadow-sm text-center py-5" style="background: linear-gradient(135deg, #f8fbff 0%, #f5f9ff 100%);">
                    <div class="card-body d-flex flex-column align-items-center justify-content-center gap-3">
                        <div style="width: 110px; height: 110px; border-radius: 50%; background: rgba(37, 99, 235, 0.10); display: flex; align-items: center; justify-content: center;">
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M32 10C21.5 10 13 18.5 13 29V38.5L10 42V45H54V42L51 38.5V29C51 18.5 42.5 10 32 10Z" fill="#60A5FA"/>
                                <path d="M24 47C24 41.5 27.5 37 32 37C36.5 37 40 41.5 40 47H24Z" fill="#2563EB"/>
                                <circle cx="32" cy="24" r="8" fill="#FFFFFF"/>
                            </svg>
                        </div>
                        <div>
                            <h6 class="mb-2 fw-semibold text-dark">No hay notificaciones por el momento</h6>
                            <p class="mb-0 text-muted">Cuando aparezcan alertas térmicas, se mostrarán aquí automáticamente.</p>
                        </div>
                    </div>
                </div>
            </div>
        `);
    };

    const renderCards = (page) => {
        const $container = $("#notifications-container").empty();

        if (mensajes.length === 0) {
            renderEmptyState();
            return;
        }

        const start = (page - 1) * itemsPerPage;
        const pageItems = mensajes.slice(start, start + itemsPerPage);

        pageItems.forEach((notification) => {
            const isAttended = !!notification?.attended;
            const statusClass = isAttended ? "status-pill status-pill--ok" : "status-pill status-pill--pending";
            const statusIcon = isAttended ? "bi-check-circle-fill" : "bi-exclamation-circle-fill";
            const statusLabel = isAttended ? "Atendida" : "No atendida";
            const renderedNotification = parseNotification(notification?.notification_description || "");
            const tempColor = renderedNotification.temperature != null && renderedNotification.temperature > 30 ? "text-danger" : "text-info";
            const unitTitle = renderedNotification.unit || "Unidad sin identificar";

            $container.append(`
                <div class="col-12 col-sm-6 col-lg-4 col-xl-3 d-flex">
                    <div class="card notification-card flex-fill h-100">
                        <div class="card-header d-flex justify-content-between align-items-start gap-2" style="background: ${notification?.color ? `${notification.color}14` : 'linear-gradient(135deg, #f8fbff 0%, #eef5ff 100%)'};">
                            <div class="d-flex align-items-center gap-2 text-truncate">
                                <div class="notifications-badge" style="width: 36px; height: 36px; font-size: 0.95rem; box-shadow: none; background: linear-gradient(135deg, #2563eb 0%, #60a5fa 100%);">
                                    <i class="bi bi-truck"></i>
                                </div>
                                <div class="min-w-0">
                                    <div class="fw-semibold text-dark text-truncate">${unitTitle}</div>
                                    <small class="text-muted">Alerta térmica</small>
                                </div>
                            </div>
                            <span class="${statusClass}">
                                <i class="bi ${statusIcon}"></i>
                                ${statusLabel}
                            </span>
                        </div>

                        <div class="card-body d-flex flex-column">
                            <ul class="list-unstyled d-flex flex-column gap-2 flex-grow-1 mb-3">
                                <li class="d-flex align-items-center gap-2">
                                    <i class="bi bi-info-circle-fill text-primary"></i>
                                    <span>Variación de temperatura</span>
                                </li>

                                ${renderedNotification?.speed != null ? `
                                    <li class="d-flex align-items-center gap-2">
                                        <i class="bi bi-speedometer2 text-primary"></i>
                                        <span>${renderedNotification.speed} km/h</span>
                                    </li>` : ''}

                                ${renderedNotification?.temperature != null ? `
                                    <li class="d-flex align-items-center gap-2">
                                        <i class="bi bi-thermometer-half ${tempColor}"></i>
                                        <span>${renderedNotification.temperature} °C</span>
                                    </li>` : ''}

                                ${renderedNotification?.ubication != null ? `
                                    <li class="d-flex align-items-start gap-2">
                                        <i class="bi bi-pin-map-fill text-secondary mt-1"></i>
                                        <span>${renderedNotification.ubication}</span>
                                    </li>` : ''}

                                ${renderedNotification?.unit == null && renderedNotification?.speed == null &&
                    renderedNotification?.temperature == null && renderedNotification?.ubication == null ? `
                                    <li class="d-flex align-items-start gap-2">
                                        <i class="bi bi-chat-left-text-fill text-secondary mt-1"></i>
                                        <span>${notification?.notification_description || 'Descripción de notificación no disponible'}</span>
                                    </li>` : ''}
                            </ul>

                            <footer class="blockquote-footer d-flex align-items-center gap-2 mt-auto mb-0">
                                <i class="bi bi-clock-fill"></i>
                                ${notification?.date || 'Fecha no disponible'}
                            </footer>
                        </div>
                    </div>
                </div>
            `);
        });
    };

    const getPageNumbers = (current, total, delta = 2) => {
        const range = [];
        const rangeWithDots = [];
        let last = null;

        for (let i = 1; i <= total; i++) {
            // Siempre mostramos: primera, última, y las que estén cerca de la actual (± delta)
            if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
                range.push(i);
            }
        }

        range.forEach((page) => {
            if (last !== null) {
                if (page - last === 2) {
                    // hueco de un solo número -> mejor mostrarlo en vez de "..."
                    rangeWithDots.push(last + 1);
                } else if (page - last > 2) {
                    rangeWithDots.push('...');
                }
            }
            rangeWithDots.push(page);
            last = page;
        });

        return rangeWithDots;
    };

    const renderPagination = () => {
        const $pagination = $("#notifications-pagination").empty();
        if (totalPages <= 1) return;

        const $ul = $(`<ul class="pagination"></ul>`);

        $ul.append(`
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" data-page="${currentPage - 1}">Anterior</a>
        </li>
    `);

        getPageNumbers(currentPage, totalPages).forEach((page) => {
            if (page === '...') {
                $ul.append(`
                <li class="page-item disabled">
                    <span class="page-link">…</span>
                </li>
            `);
            } else {
                $ul.append(`
                <li class="page-item ${page === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${page}">${page}</a>
                </li>
            `);
            }
        });

        $ul.append(`
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" data-page="${currentPage + 1}">Siguiente</a>
        </li>
    `);

        $pagination.append($ul);
    };

    const goToPage = (page) => {
        if (page < 1 || page > totalPages) return;
        currentPage = page;
        renderCards(currentPage);
        renderPagination();
    };

    const parseNotification = (text = "") => {
        const unitMatch = text.match(/^(.+?):/);
        const tempMatch = text.match(/sensor TEMPERATURA activado con el valor\s+([-+]?\d+\.?\d*)\s*°C/i);
        const dateMatch = text.match(/En\s+(\d{2}\.\d{2}\.\d{4}\s+\d{2}:\d{2}:\d{2})/i);
        const speedMatch = text.match(/velocidad de\s+([-+]?\d+\.?\d*)\s*km\/h/i);
        const ubicationMatch = text.match(/cerca de\s+'([^']+)'/i);

        return {
            unit: unitMatch ? unitMatch[1].trim() : null,
            temperature: tempMatch ? parseFloat(tempMatch[1]) : null,
            date: dateMatch ? dateMatch[1].trim() : null,
            speed: speedMatch ? parseFloat(speedMatch[1]) : null,
            ubication: ubicationMatch ? ubicationMatch[1].trim() : null
        };
    };

    // Delegación de eventos: evita listeners duplicados al re-renderizar
    $("#notifications-pagination").off("click").on("click", "a.page-link", function (e) {
        e.preventDefault();
        goToPage(parseInt($(this).data("page")));
    });

    $("#btn-summary-notifications").on("click", async function (e) {
        await NotificationsSummary();
    });

    $("#btn-all-notifications").on("click", async function (e) {
        const notifications = await notificationsService.getNotifications();
        if( notifications?.mensaje?.length > 0 ) {
            Notifications(notifications);
        }
    });

    goToPage(1);

};