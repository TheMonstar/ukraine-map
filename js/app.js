/**
 * Ukraine Frontline Map - Public Version
 * Based on Attack Map Dashboard
 * 
 * OIL: https://publicgemdata.nyc3.cdn.digitaloceanspaces.com/interim_maps/goit_map_2025-03.geojson
 */

// GCP API base URL - update this to your GCP endpoint
const API_BASE_URL = 'https://europe-west1-high-electron-312820.cloudfunctions.net/flask-app';
const APP_STATIC_URL = 'https://storage.googleapis.com/telegram-reader-static/static';

class AttackMapDashboard {
    /** @type {Function|null} */ updateDailyPositions = null;
    /** @type {Function|null} */ renderPositionChanges = null;

    constructor() {
        this.regionCoordinates = {
            'Kharkiv': [49.9, 36.25],
            'Kupiansk': [49.8, 37.9],
            'Lyman': [49.2, 37.4],
            'Siversk': [48.85, 37.9],
            'Kramatorsk': [48.6, 37.5],
            'Toretsk': [48.3, 38.0],
            'Pokrovsk': [48.1, 37.3],
            'Novopavlivka': [47.8, 36.8],
            'Gulyaipole': [47.5, 36.4],
            'Orikhiv': [47.8, 35.6],
            'Prydniprovske': [46.75, 33.3],
            'Kursk': [51.38, 34.39],
            "Восток": [48.1, 36.6],
            "Днепр": [46.75, 33.3],
            "Запад": [49.7, 37.45],
            "Юг": [48.3, 38.0],
            "Центр": [48.1, 37.3],
            "Север": [51.1, 35.2],
            "Undefined": [48.847940, 35.463912]
        };
        //[[[36.716309,47.739346],[36.303635,47.839905],[36.386719,48.173328],[37.043152,47.977058],[37.493196,47.936982],[36.716309,47.739346]]]
        //[[[36.997833,47.622827],[36.105194,47.89701],[36.386719,48.173328],[37.043152,47.977058],[37.493196,47.936982],[36.997833,47.622827]]]
        // Two independent chains of wedges across the front: the 12 GSUA axes
        // and the 6 Russian MoD groupings. Each chain is a partition - the
        // wedges tile a continuous band with no gaps or overlaps - grown 10 km
        // beyond the hand-drawn baseline so an axis keeps holding its
        // settlements as the line moves. Verified against the 27k geolocated
        // GSUA engagements of 2025-01..2026-09: 99.9% land inside some wedge.
        this.regionPolygons = {
            Orikhiv: '[[[35.374235,47.333903],[35.103799,47.737624],[35.864795,47.868252],[36.204135,47.426458],[35.773941,47.283513],[35.374235,47.333903]]]',
            Gulyaipole: '[[[37.128999,47.582538],[35.973674,47.937408],[35.864795,47.868252],[36.204135,47.426458],[36.583518,47.517972],[37.128999,47.582538]]]',
            Novopavlivka: '[[[37.128999,47.582538],[35.973674,47.937408],[36.27561,48.224344],[37.043152,47.977058],[37.620933,47.909697],[37.128999,47.582538]]]',
            Pokrovsk: '[[[37.620933,47.909697],[37.551097,48.153576],[37.825032,48.241804],[37.260812,48.667559],[36.660049,48.559079],[36.27561,48.224344],[37.043152,47.977058],[37.620933,47.909697]]]',
            Toretsk: '[[[38.133051,48.43023],[37.825032,48.241804],[37.260812,48.667559],[37.646027,48.563457],[38.133051,48.43023]]]',
            Kramatorsk: '[[[38.133051,48.43023],[38.1822,48.616849],[37.549814,48.942988],[37.350613,48.853022],[37.260812,48.667559],[37.646027,48.563457],[38.133051,48.43023]]]',
            Siversk: '[[[38.017502,48.916633],[38.362519,49.000647],[38.312731,48.70788],[38.1822,48.616849],[37.549814,48.942988],[37.895966,48.877298],[38.017502,48.916633]]]',
            Lyman: '[[[38.017502,48.916633],[38.362519,49.000647],[38.129233,49.176455],[38.193747,49.343313],[38.113694,49.474149],[37.300719,49.416908],[37.414143,49.174346],[37.471275,49.072854],[37.549814,48.942988],[37.895966,48.877298],[38.017502,48.916633]]]',
            Kupiansk: '[[[37.659073,49.810979],[38.023122,50.0982],[38.113694,49.474149],[37.300719,49.416908],[37.261902,49.732088],[37.659073,49.810979]]]',
            Kharkiv: '[[[37.659073,49.810979],[38.023122,50.0982],[37.309826,50.506215],[36.653187,50.427044],[35.67408,50.581118],[34.848018,50.356494],[36.45267,49.923963],[37.261902,49.732088],[37.659073,49.810979]]]',
            Kursk: '[[[34.212205,52.458157],[34.728062,52.043042],[35.075043,51.595914],[35.491704,51.213486],[35.67408,50.581118],[34.848018,50.356494],[34.270019,50.603398],[33.854565,50.957234],[33.619757,51.261978],[33.215117,51.816584],[33.305639,52.316488],[34.212205,52.458157]]]',
            Prydniprovske: '[[[35.103799,47.737624],[35.374235,47.333903],[34.346449,47.208984],[33.739412,46.715178],[32.377463,46.319817],[31.817854,46.482622],[31.877534,46.889715],[33.194505,47.211717],[33.806565,47.566425],[35.103799,47.737624]]]',
            Днепр: '[[[31.333631,46.754401],[31.642296,46.335633],[32.507136,46.313707],[33.810686,46.676191],[34.601448,47.151258],[36.108172,47.345738],[35.8803,47.872729],[35.221642,47.812248],[34.04974,47.730991],[31.333631,46.754401]]]',
            "Восток": '[[[36.929855,48.011523],[37.31217,47.936022],[36.748615,47.516302],[36.108172,47.345738],[35.8803,47.872729],[36.402391,48.166434],[36.929855,48.011523]]]',
            "Запад": '[[[38.415492,48.943053],[38.157118,50.007482],[37.892234,50.208006],[37.25133,49.706756],[37.41186,48.890969],[38.415492,48.943053]]]',
            "Юг": '[[[38.415492,48.943053],[38.11873,48.3581],[37.695768,48.168809],[37.661819,48.474279],[36.981874,48.623012],[37.41186,48.890969],[38.415492,48.943053]]]',
            "Центр": '[[[36.929855,48.011523],[37.31217,47.936022],[37.695768,48.168809],[37.661819,48.474279],[36.981874,48.623012],[36.402391,48.166434],[36.929855,48.011523]]]',
            "Север": '[[[34.816183,50.417616],[33.758522,51.096669],[33.644858,51.546969],[35.273147,51.337335],[36.083678,50.631574],[37.502579,50.662419],[37.892234,50.208006],[37.25133,49.706756],[35.981173,49.89229],[34.816183,50.417616]]]'
        }
        this.regionPolygonCache = new Map();

        this.map = null;
        this.markers = null;
        this.frontlineLayer = null;
        this.clusterLayer = null;
        this.deepLayer = null;
        this.featureLayer = null;

        this.eventsLayer = null;
        this.terrainAnalysis = null;
        this.infiltration = null;
        this.losLayer = null;
        this.forestLayer = null;
        this.infiltrationLayer = null;
        this.eventsData = [];
        this.eventsFilterEnabled = {};
        this.eventsNameFilter = '';
        this.eventsRefreshDebounce = null;
        this.eventsLoading = false;
        this.eventsStale = false;

        this.modrLayer = null;
        this.modrData = [];
        this.modrRefreshDebounce = null;
        this.modrLoading = false;

        this.riaEventsLayer = null;
        this.riaEventsData = [];
        this.riaEventsFilterEnabled = {};
        this.riaEventsNameFilter = '';
        this.riaEventsRefreshDebounce = null;
        this.riaEventsLoading = false;

        this.owlEventsLayer = null;
        this.owlEventsData = [];
        this.owlEventsFilterEnabled = {};
        this.owlEventsActorFilter = { RU: true, UA: true };
        this.owlEventsOutcomeFilter = {};
        // Keyed `target|kind` — `unknown` is valid under every parent, so a bare kind key
        // would make one parent's `unknown` toggle all of them. Targets have no separate
        // state: the target checkbox reflects and drives its kinds.
        this.owlEventsKindFilter = {};
        this.owlEventsWeaponFilter = {};
        this.owlEventsTerritoryFilter = { ukraine: true, occupied: true, russia: true };
        this.owlEventsNameFilter = '';
        this.owlEventsRefreshDebounce = null;
        this.owlEventsLoading = false;

        this.ditchesRefreshDebounce = null;
        this.unitsNameFilter = '';

        this.startDate = null;
        this.endDate = null;
        this.minDate = null;
        this.maxDate = null;
        this.sliderLock = false;
        this.selectRegions = [];
        this.regionSelectionVersion = 0;
        this.directionData = [];
        this.locationData = [];
        this.cachedFrontline = null;
        this.copiedFrontline = [];
        this.modOverlay = null;
        this.russiaOverlay = null;
        this.ukraineOverlay = null;
        this.amkOverlay = null;
        this.owlOverlay = null;
        this.radovOverlay = null;
        this.iswOverlay = null;
        this.suriyakOverlay = null;
        this.creamyOverlay = null;
        this.russiaMergedPolygon = null; // Store merged Russia polygon for comparison
        this.ukraineMergedPolygon = null; // Store merged Ukraine polygon for comparison
        this.amkMergedPolygon = null; // Store the merged AMK polygon for comparison
        this.owlMergedPolygon = null; // Store the merged OWL polygon for comparison
        this.radovMergedPolygon = null; // Store the merged Radov polygon for comparison
        this.iswMergedPolygon = null; // Store the merged ISW polygon for comparison
        this.suriyakMergedPolygon = null; // Store the merged Suriyak polygon for comparison
        this.comparisonLayer = null;
        this.comparisonOverlapLayer = null; // Store overlap layer
        this.directionBorders = {};

        // Polygon selection functionality
        this.drawControl = null;
        this.drawnItems = null;
        this.selectedPolygons = [];
        this.selectedRoadFeatures = new Set(); // road properties.id values
        this.lastClickedRoadFeature = null;
        this.polygonVersion = 0;
        this.polygonSelectionEnabled = false;
        this.currentDiffResult = null;
        this.diffSliceCount = 0;
        this.diffSliceDates = [];
        this.diffSliceSlider = null;
        // RU Shadow reach bands: handle positions in km, ascending
        this.ruShadowValues = [500];
        this.ruShadowSlider = null;
        this.positionsData = null;
        this.analyzeUnitsEnabled = false;

        // Ruler tool
        this.rulerEnabled = false;
        this.rulerPolyline = null;
        this.rulerPoints = [];
        this.rulerMarkers = [];
        this.rulerTooltip = null;
        this.boxCoordsFirst = null;
        this.boxCoordsRect = null;

        // Image overlay
        this.customImageOverlay = null;
        this.imageResizeMode = false;
        this.imageFreeShapeMode = false;
        this.imageFreeCorners = null;
        this.imageMeshPoints = null;   // { n, points } for 9/16-point mesh warp
        this.imageMeshWarp = null;     // ImageMeshWarp renderer instance
        this.imageMeshMarkers = [];
        this._updateFreeTransformBound = null;
        this.imageCornerMarkers = [];
        this.currentImageBounds = null;
        this.customImageObjectUrl = null;
        this.imageOverlayLayers = []; // committed (saved) image overlays, each with its own opacity
        this._nextImageOverlayId = 1;

        // Region and settlement data
        this.regionsData = null;
        this.settlementsData = null;
        this.selectedRegions = [];
        this.occupiedTerritories = null;
        this.settlementsLayer = L.layerGroup();
        this.settlementBordersLayer = L.layerGroup();
        this.settlementBufferLayer = L.layerGroup();
        this.settlementLocalBoundariesLayer = L.layerGroup();
        this.settlementPopupBoundariesLayer = L.layerGroup();
        this.settlementNamesLayer = L.layerGroup();
        this.settlementTimelineLayer = L.layerGroup();
        this.settlementProgressHeatLayer = L.layerGroup();
        this.filteredSettlements = [];
        this.currentPredefinedRegion = null;
        this.settlementBoundariesCache = new Map(); // Cache for API responses
        this.settlementBoundariesData = null; // Offline boundaries data
        this.renderedBoundaries = new Set(); // Track which boundaries are already rendered

        // Data storage for different sources
        this.sourceData = {
            gsua: { direction: [], location: [] },
            mod: { direction: [], location: [] },
            air: { direction: [], location: [] }
        };

        this.animationInterval = null;
        this.isPlaying = false;
        this.playbackSpeed = 1000;

        // Add map style definitions
        this.mapboxToken = localStorage.getItem('mapboxToken') || '';
        this.mapStyles = {
            mapbox: {
                url: `https://api.mapbox.com/styles/v1/mapbox/navigation-day-v1/tiles/{z}/{x}/{y}?access_token=${this.mapboxToken}&language=en`,
                attribution: '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a>'
            },
            carto: {
                url: 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
                attribution: '&copy; OpenStreetMap &copy; CartoDB'
            },
            osm: {
                url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            },
            esri: {
                url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
                attribution: '&copy; Esri'
            },
            'esri-elevation': {
                url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                attribution: '&copy; Esri'
            },
            'mapbox-kirk': {
                url: 'https://c.tile.opentopomap.org/{z}/{x}/{y}.png',
                attribution: '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a>'
            },
            'nasa-gibs': {
                url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/2026-05-19/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpeg',
                attribution: 'Imagery provided by GIBS, operated by the NASA/GSFC/Earth Science Data and Information System (ESDIS) project',
                // Daily imagery: the /YYYY-MM-DD/ segment tracks the date slider.
                dated: true,
                maxNativeZoom: 9
            },
            'nasa-black-marble': {
                // Daily VIIRS day/night band — the dated night-lights product, so
                // the date slider and the compare swipe both work on it.
                url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_DayNightBand_At_Sensor_Radiance/default/2026-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png',
                attribution: 'Imagery provided by GIBS, operated by the NASA/GSFC/Earth Science Data and Information System (ESDIS) project',
                dated: true,
                maxNativeZoom: 8
            },
            'nasa-black-marble-2016': {
                // Static 2016 composite — the poster-quality one, no date variation.
                url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png',
                attribution: 'Imagery provided by GIBS, operated by the NASA/GSFC/Earth Science Data and Information System (ESDIS) project',
                maxNativeZoom: 8
            }
        };

        this.currentTileLayer = null;
        // NASA GIBS date-compare swipe: second imagery layer clipped to the
        // right of a draggable divider. Dates come from the main date slider.
        this.nasaCompare = false;
        this.nasaCompareLayer = null;
        this.nasaSwipePos = 0.5;

        this.ui = {};
        this.updateMapDebounce = null;
        this.attackLegendEl = null;

        this.layers = new MapLayers(this);
        this.dataStore = new DataStore(this);
        this.settlements = new Settlements(this);
        this.lineFeatures = new LineFeatures(this);
        this.overpass = new Overpass(this);
        this.weather = new WeatherForecast(this);
        this.coords = new Coords(this);
        this.uiBindings = new UiBindings(this);
    }

    /**
     * Initialize the map and all components
     */
    init() {
        this.layers.initMap();
        this.lineFeatures.init();
        this.mapUmlEngine = new MapUMLEngine(this);
        this.poster = new Poster(this);
        this.charts = new Charts(this);
        this.terrainAnalysis = new TerrainAnalysis(this);
        this.infiltration = new Infiltration(this);
        this.uiBindings.init();
        this.terrainAnalysis._initLosCanvas();
        this.buildRegionPolygonCache();
        this.addLegend();
        this.initDates();
        this.initDiffSlices();
        this.initPredefinedRegions();
        this.loadGeographicData();
        this.initSidebar();
    }

    /**
     * Initialize sidebar toggle and accordion behavior
     */
    initSidebar() {
        const sidebar = document.getElementById('sidebar');
        const toggle = document.getElementById('sidebar-toggle');
        if (toggle && sidebar) {
            toggle.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
            });
        }

        // Accordion behavior (independent toggle, no auto-close)
        document.querySelectorAll('.accordion-header').forEach(header => {
            header.addEventListener('click', () => {
                const section = header.parentElement;
                const body = section.querySelector('.accordion-body');
                const arrow = header.querySelector('.accordion-arrow');
                const isOpen = body.style.display !== 'none';

                body.style.display = isOpen ? 'none' : 'block';
                arrow.innerHTML = isOpen ? '&#9654;' : '&#9660;';
            });
        });
    }

    cacheUI() {
        const ids = [
            'map-style',
            'nasa-compare',
            'nasa-swipe-slider',
            'nasa-swipe-controls',
            'diff-area',
            'shadow-ua',
            'ru-shadow',
            'ru-shadow-controls',
            'ru-shadow-slider',
            'ru-shadow-max',
            'ru-shadow-add',
            'ru-shadow-remove',
            'ru-shadow-labels',
            'clusterRadius',
            'optimize-polygons',
            'diff-highlight',
            'losses-input-container',
            'losses-input',
            'regions-highlight',
            'diff-slices-count',
            'diff-slices-slider',
            'diff-slices-labels',
            'total-gains',
            'total-captured',
            'total-grayed',
            'settlements-in-diff',
            'slice-territory-stats',
            'date-slider',
            'date',
            'captured',
            'playback-speed',
            'play-btn',
            'copy-btn',
            'lock-sliders',
            'feature-ditches',
            'russia-overlay',
            'ukraine-overlay',
            'charts-panel', 'charts-panel-on', 'charts-body', 'charts-status', 'charts-expand',
            'amk-overlay',
            'creamy-overlay',
            'owl-overlay',
            'compare-deep-amk',
            'duplicate-layer',
            'duplicate-layer-source',
            'compare-layer-1',
            'compare-layer-2',
            'compare-mode',
            'clear-comparison',
            'feature-wire',
            'feature-dragon',
            'feature-positions-ua',
            'filter-usf-units',
            'usf-period-select',
            'usf-metric-select',
            'feature-positions-ru',
            'analyze-positions',
            'position-change',
            'position-change-controls',
            'filter-trace-distance',
            'trace-distance-limit',
            'filter-trace-distance-less',
            'trace-distance-limit-less',
            'units-analysis-panel',
            'polygon-select',
            'clear-polygons',
            'export-polygons',
            'ruler-tool',
            'box-coords-tool',
            'box-coords-hint',
            'load-image-overlay',
            'clear-image-overlay',
            'enable-image-resize',
            'image-opacity-slider',
            'image-overlay-url',
            'image-opacity-value',
            'predefined-regions',
            'search-in-predefined-region',
            'search-in-polygons',
            'load-selected-regions',
            'exclude-occupied',
            'calculate-unoccupied',
            'refresh-optimization',
            'show-settlements',
            'filter-settlements-radius',
            'show-settlement-timeline',
            'settlement-timeline-status-controls',
            'settlement-timeline-result-count',
            'settlement-progress-heatmap',
            'settlement-progress-source',
            'settlement-progress-metric',
            'settlement-progress-hex-size',
            'settlement-progress-min-samples',
            'settlement-progress-summary',
            'settlements-border',
            'search-in-regions',
            'settlement-search',
            'settlement-search-results',
            'settlement-legend',
            'settlement-boundaries-loader',
            'boundaries-progress-bar',
            'boundaries-loader-text',
            'selected-area',
            'selected-population',
            'captured-in-selection',
            'captured-population',
            'highlighted-in-selection',
            'grayed-in-selection',
            'frontline-length',
            'capture-percentage',
            'shadow-population',
            'unoccupied-area',
            'unoccupied-population',
            'units-count',
            'units-list',
            'total-attacks',
            'region-stats',
            'clusterRadius',
            'hide-markers',
            'group-markers',
            'marker-display',
            'show-regions',
            'show-line',
            'snap-regions',
            'date-start',
            'date-end',
            'feature-events',
            'events-controls',
            'events-locked',
            'events-filter-list',
            'events-attribution',
            'events-reload-btn',
            'feature-ria-events',
            'ria-events-filter-list',
            'ria-events-attribution',
            'feature-owl-events',
            'owl-events-filter-list',
            'owl-events-attribution',
            'event-heatmap',
            'event-coverage',
            'forest-overlay',
            'los-p2p-mode',
            'los-viewshed-mode',
            'los-observer-height',
            'los-target-height',
            'los-target-height-row',
            'los-radius',
            'los-radius-row',
            'los-tree-bonus',
            'los-hint',
            'los-status',
            'los-clear',
            'infil-mode',
            'infil-radius',
            'infil-cell',
            'infil-routes',
            'infil-routes-row',
            'infil-route-mode',
            'infil-corridor',
            'infil-tolerance',
            'infil-corridor-row',
            'infil-snap',
            'infil-snap-row',
            'infil-terrain',
            'infil-derived',
            'infil-profile',
            'show-watermark',
            'custom-kml-status',
            'map-watermark',
            'infil-hint',
            'infil-status',
            'infil-spinner',
            'infil-to-drawing',
            'infil-clear',
            'cursor-coords',
            'goto-input',
            'goto-results',
            'mgrs-grid',
            'step-back-btn',
            'step-fwd-btn',
            'sidebar-search',
            'active-layer-chips',
            'shortcuts-help-modal',
            'road-km-shadow-stats',
            'road-km-diff-stats'
        ];
        ids.forEach(id => {
            this.ui[id] = document.getElementById(id);
        });
    }

    buildRegionPolygonCache() {
        Object.entries(this.regionPolygons).forEach(([name, coordsJson]) => {
            try {
                const polygonCoords = JSON.parse(coordsJson);
                const turfPolygon = turf.polygon(polygonCoords);
                this.regionPolygonCache.set(name, turfPolygon);
            } catch (error) {
                console.warn(`Failed to parse region polygon ${name}:`, error);
            }
        });
    }

    getEl(id) {
        return this.ui[id] || document.getElementById(id);
    }

    /** How GSUA and MoDR markers are drawn: 'cluster' | 'none' | 'heatmap'. */
    markerDisplayMode() {
        return this.getEl('marker-display')?.value || 'cluster';
    }

    bindUI(id, event, handler, options) {
        const el = this.getEl(id);
        if (!el) {
            return null;
        }
        el.addEventListener(event, handler, options);
        return el;
    }

    setText(id, value) {
        const el = this.getEl(id);
        if (el) {
            el.textContent = value;
        }
    }

    setHTML(id, value) {
        const el = this.getEl(id);
        if (el) {
            el.innerHTML = value;
        }
    }

    isChecked(id) {
        const el = this.getEl(id);
        return !!el?.checked;
    }

    getDirectionColor(dir) {

        const directionColors = {
            Gulyaipole: '#1f77b4', // blue
            Novopavlivka: '#ff7f0e', // orange
            Pokrovsk: '#2ca02c', // green
            Toretsk: '#d62728', // red
            Kramatorsk: '#9467bd', // purple
            Siversk: '#8c564b', // brown
            Lyman: '#e377c2', // pink
            Kupiansk: '#7f7f7f', // gray
            Kharkiv: '#bcbd22', // olive
            Orikhiv: '#17becf', // cyan
            Prydniprovske: '#ffbb78',  // light orange
            Восток: '#1f77b4',
            Днепр: '#ffbb78',
            Запад: '#e377c2',
            Север: '#bcbd22',
            Центр: '#2ca02c',
            Юг: '#d62728'
        };
        return directionColors[dir] || 'white';
    }
    /**
     * Load geographic data (regions and settlements)
     */
    async loadGeographicData() {
        const fetchJSON = async (primary, fallback) => {
            try {
                const resp = await fetch(primary);
                if (resp.ok) return await resp.json();
            } catch (e) { /* fall through */ }
            if (fallback) {
                const resp = await fetch(fallback);
                if (resp.ok) return await resp.json();
            }
            return null;
        };

        try {
            // These four are independent, so they go out together rather than in
            // series — regions and settlements each gate first paint of their layer.
            const [regionsData, settlementsData, corpsBrigadeData, ruCorpsBrigadeData] = await Promise.all([
                fetchJSON(`${APP_STATIC_URL}/regions.json`, './regions.json'),
                fetchJSON(`${APP_STATIC_URL}/settlements.json`, './settlements.json'),
                fetchJSON('./data/corps-brigade.json'),
                fetchJSON('./data/ru-corps-brigade.json')
            ]);
            this.regionsData = regionsData;
            this.settlementsData = settlementsData;

            const buildUnitHierarchy = (oobData) => {
                const names = new Set();
                const childrenByParent = new Map();
                const childKeys = ['corps', 'divisions', 'brigades', 'regiments', 'battalions', 'units'];

                const visit = (unit) => {
                    if (typeof unit === 'string') {
                        names.add(unit);
                        return unit;
                    }
                    if (!unit || typeof unit !== 'object' || !unit.name) return null;

                    names.add(unit.name);
                    const children = [];
                    childKeys.forEach(key => {
                        const entries = Array.isArray(unit[key]) ? unit[key] : [];
                        entries.forEach(entry => {
                            const childName = visit(entry);
                            if (childName) children.push(childName);
                        });
                    });
                    if (children.length) childrenByParent.set(unit.name, new Set(children));
                    return unit.name;
                };

                Object.values(oobData || {})
                    .filter(Array.isArray)
                    .flat()
                    .forEach(visit);

                return { names, childrenByParent };
            };

            const uaHierarchy = buildUnitHierarchy(corpsBrigadeData);
            this.linkedUnitNames = uaHierarchy.names;
            this.linkedUnitsByParent = uaHierarchy.childrenByParent;

            const ruHierarchy = buildUnitHierarchy(ruCorpsBrigadeData);
            this.ruLinkedUnitNames = ruHierarchy.names;
            this.ruLinkedUnitsByParent = ruHierarchy.childrenByParent;

            // Re-apply filters that depend on OOB data now that it's loaded
            if (this.isChecked('show-linked-units') && this.updateDailyPositions) {
                this.updateDailyPositions();
            }

            if (this.settlementsData) {
                console.log(`Loaded ${this.settlementsData.features?.length || 0} settlements`);
            }

            this.initRegionMultiSelect();
        } catch (error) {
            console.error('Error loading geographic data:', error);
        }
    }

    /**
     * Return the complete connected OOB branch for a unit, including ancestors,
     * siblings and descendants at every available level.
     */
    getLinkedUnitFamily(unitName) {
        const connected = new Set([unitName]);
        const queue = [unitName];
        const maps = [this.linkedUnitsByParent, this.ruLinkedUnitsByParent];

        while (queue.length) {
            const current = queue.shift();
            maps.forEach(map => {
                if (!map) return;

                map.get(current)?.forEach(child => {
                    if (!connected.has(child)) {
                        connected.add(child);
                        queue.push(child);
                    }
                });

                map.forEach((children, parent) => {
                    if (!children.has(current)) return;
                    if (!connected.has(parent)) {
                        connected.add(parent);
                        queue.push(parent);
                    }
                    children.forEach(sibling => {
                        if (!connected.has(sibling)) {
                            connected.add(sibling);
                            queue.push(sibling);
                        }
                    });
                });
            });
        }

        return connected;
    }

    /**
     * Offline settlement boundary geometries, keyed `${osm_type}_${osm_id}`.
     *
     * This file is ~47 MB (15 MB gzipped) and only two opt-in features read it,
     * so it is fetched on first use rather than during init. Concurrent callers
     * share one request; the result is cached for the life of the page.
     */
    loadSettlementBoundariesData() {
        if (this.settlementBoundariesData) return Promise.resolve(this.settlementBoundariesData);
        if (this._boundariesDataPromise) return this._boundariesDataPromise;

        // Measured uncompressed size — the file is gzipped on the wire, so
        // Content-Length can't drive the progress bar.
        const EXPECTED_BYTES = 48.9e6;

        this._boundariesDataPromise = (async () => {
            const settlements = this.settlements;
            settlements?.showBoundariesLoader();
            try {
                const response = await fetch('./data/settlements_boundaries.json');
                if (!response.ok) throw new Error(`HTTP ${response.status}`);

                let text;
                if (response.body) {
                    // Decode each chunk as it arrives and drop it. Collecting the
                    // chunks and running them through a Blob + ArrayBuffer instead
                    // would keep four full copies of a 47 MB payload alive at once.
                    const reader = response.body.getReader();
                    const decoder = new TextDecoder();
                    let received = 0;
                    text = '';
                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        received += value.length;
                        text += decoder.decode(value, { stream: true });
                        settlements?.updateBoundariesLoader(
                            Math.min(99, Math.round(100 * received / EXPECTED_BYTES)),
                            `Settlement boundaries: ${(received / 1e6).toFixed(1)} MB`
                        );
                    }
                    text += decoder.decode();
                } else {
                    text = await response.text();
                }
                settlements?.updateBoundariesLoader(100, 'Settlement boundaries: parsing...');
                this.settlementBoundariesData = JSON.parse(text);
                return this.settlementBoundariesData;
            } catch (error) {
                console.error('Failed to load settlement boundaries:', error);
                // Let a later toggle retry instead of caching the failure forever
                this._boundariesDataPromise = null;
                return null;
            } finally {
                settlements?.hideBoundariesLoader();
            }
        })();

        return this._boundariesDataPromise;
    }

    /**
     * Load local file (fallback method)
     */
    async loadLocalFile(filename) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = filename;
            script.onload = () => resolve(window.geojsonData);
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * Initialize predefined regions dropdown
     */
    initPredefinedRegions() {
        const select = this.getEl('predefined-regions');
        if (!select) {
            return;
        }

        // Add options for each predefined region
        Object.keys(this.regionPolygons).forEach(regionName => {
            const option = document.createElement('option');
            option.value = regionName;
            option.textContent = regionName;
            select.appendChild(option);
        });
    }

    /**
     * Initialize region multiselect dropdown
     */
    initRegionMultiSelect() {
        const select = this.getEl('region-multiselect');
        if (!select) {
            return;
        }

        if (this.regionsData && this.regionsData.features) {
            this.regionsData.features.forEach(region => {
                const option = document.createElement('option');
                option.value = region.properties.name;
                option.textContent = region.properties.name;
                select.appendChild(option);
            });
        }
    }

    /**
     * Load selected regions from multiselect
     */
    loadSelectedRegions() {
        const select = this.getEl('region-multiselect');
        const btn = this.getEl('load-selected-regions');

        if (!select) {
            return;
        }
        const selectedOptions = Array.from(select.selectedOptions);

        if (selectedOptions.length === 0) {
            this.clearSelectedPolygons();
            return;
        }

        if (btn) {
            btn.classList.add('btn-loading');
        }

        // Use a short timeout to let the UI update and show the loading state
        setTimeout(() => {
            // Clear existing selections
            this.clearSelectedPolygons();

            selectedOptions.forEach(option => {
                const regionName = option.value;
                this.loadRegionPolygon(regionName);
            });
            this.polygonVersion += 1;

            // Calculate statistics after loading all regions
            this.calculateSelectedAreaStatistics();

            if (btn) {
                btn.classList.remove('btn-loading');
            }
        }, 50);
    }

    /**
     * Load a region polygon from regions.json
     */
    loadRegionPolygon(regionName) {
        if (!this.regionsData || !this.regionsData.features) {
            console.error('Regions data not loaded');
            return;
        }

        const region = this.regionsData.features.find(r => r.properties.name === regionName);
        if (!region) {
            console.error(`Region ${regionName} not found`);
            return;
        }

        try {
            // Convert GeoJSON to Leaflet polygon
            const geoJsonLayer = L.geoJSON(region, {
                style: {
                    color: '#3388ff',
                    weight: 2,
                    fillOpacity: 0.2
                }
            });

            geoJsonLayer.eachLayer(layer => {
                this.drawnItems.addLayer(layer);
                this.selectedPolygons.push(layer);
                this.selectedRegions.push(regionName);
            });

            // Fit map to show all selected regions
            if (this.selectedPolygons.length > 0) {
                const group = new L.featureGroup(this.selectedPolygons);
                this.map.fitBounds(group.getBounds(), { padding: [20, 20] });
            }

            console.log(`Loaded region: ${regionName}`);

        } catch (error) {
            console.error(`Error loading region ${regionName}:`, error);
        }
    }

    /**
     * Load a predefined region polygon
     */
    loadPredefinedRegion(regionName) {
        if (!this.regionPolygons[regionName]) {
            console.error(`Region ${regionName} not found in predefined regions`);
            return;
        }

        try {
            // Parse the coordinates string
            const coordinatesString = this.regionPolygons[regionName];
            const coordinates = JSON.parse(coordinatesString);

            // Convert from GeoJSON format [lng, lat] to Leaflet format [lat, lng]
            const leafletCoords = coordinates[0].map(coord => [coord[1], coord[0]]);

            // Create the polygon
            const polygon = L.polygon(leafletCoords, {
                color: '#3388ff',
                weight: 2,
                fillOpacity: 0.2
            });

            // Add to drawnItems and selectedPolygons
            this.drawnItems.addLayer(polygon);
            this.selectedPolygons.push(polygon);
            this.polygonVersion += 1;

            // Log coordinates
            this.printPolygonCoordinates(polygon, `LOADED (${regionName})`);

            // Calculate statistics
            this.calculateSelectedAreaStatistics();

            // Fit map to polygon bounds
            this.map.fitBounds(polygon.getBounds(), { padding: [20, 20] });

            console.log(`Loaded predefined region: ${regionName}`);

        } catch (error) {
            console.error(`Error loading predefined region ${regionName}:`, error);
        }
    }

    /**
     * Initialize polygon selection functionality
     */
    initPolygonSelection() {
        // Create feature group for drawn items
        this.drawnItems = new L.FeatureGroup();
        this.map.addLayer(this.drawnItems);

        // Initialize the draw control but don't add it to the map yet
        this.drawControl = new L.Control.Draw({
            position: 'topright',
            draw: {
                polyline: false,
                marker: false,
                circle: false,
                rectangle: true,
                polygon: true,
                circlemarker: false
            },
            edit: {
                featureGroup: this.drawnItems,
                remove: true
            }
        });

        // Handle drawing events
        this.map.on(L.Draw.Event.CREATED, (e) => {
            const layer = e.layer;
            this.drawnItems.addLayer(layer);
            this.selectedPolygons.push(layer);
            this.polygonVersion += 1;
            this.printPolygonCoordinates(layer, 'CREATED');
            this.calculateSelectedAreaStatistics();

            // Refresh settlement display and search if polygon filtering is enabled
            if (this.isChecked('search-in-polygons')) {
                if (this.isChecked('show-settlements')) {
                    this.displaySettlements();
                }
                const searchValue = this.getEl('settlement-search')?.value;
                if (searchValue?.trim()) {
                    this.handleSettlementSearch(searchValue);
                }
            }
        });

        this.map.on(L.Draw.Event.DELETED, (e) => {
            const layers = e.layers;
            layers.eachLayer((layer) => {
                const index = this.selectedPolygons.indexOf(layer);
                if (index > -1) {
                    this.selectedPolygons.splice(index, 1);
                }
            });
            this.polygonVersion += 1;
            this.calculateSelectedAreaStatistics();

            // Refresh settlement display and search if polygon filtering is enabled
            if (this.isChecked('search-in-polygons')) {
                if (this.isChecked('show-settlements')) {
                    this.displaySettlements();
                }
                const searchValue = this.getEl('settlement-search')?.value;
                if (searchValue?.trim()) {
                    this.handleSettlementSearch(searchValue);
                }
            }
        });

        this.map.on(L.Draw.Event.EDITED, (e) => {
            const layers = e.layers;
            layers.eachLayer((layer) => {
                this.printPolygonCoordinates(layer, 'EDITED');
            });
            this.polygonVersion += 1;
            this.calculateSelectedAreaStatistics();

            // Refresh settlement display and search if polygon filtering is enabled
            if (this.isChecked('search-in-polygons')) {
                if (this.isChecked('show-settlements')) {
                    this.displaySettlements();
                }
                const searchValue = this.getEl('settlement-search')?.value;
                if (searchValue?.trim()) {
                    this.handleSettlementSearch(searchValue);
                }
            }
        });
    }

    /**
     * Print polygon coordinates to console for future use as predefined areas
     */
    printPolygonCoordinates(layer, action) {
        try {
            const geoJSON = layer.toGeoJSON();
            const coordinates = geoJSON.geometry.coordinates;

            console.log(`\n=== POLYGON ${action} ===`);
            console.log('GeoJSON Coordinates:');
            console.log(JSON.stringify(coordinates, null, 2));

            // Also print in a more readable format for manual use
            if (geoJSON.geometry.type === 'Polygon') {
                const coords = coordinates[0]; // Get the outer ring
                console.log('\nReadable Format (lat, lng):');
                coords.forEach((coord, index) => {
                    console.log(`Point ${index + 1}: [${coord[0]}, ${coord[1]}]`);
                });

                // Print as array for easy copy-paste
                const latLngArray = coords.map(coord => [coord[0], coord[1]]);
                console.log('\nArray format for Leaflet:');
                console.log(JSON.stringify(latLngArray, null, 2));

                // Calculate area for reference
                const area = turf.area(geoJSON) / 1000000; // Convert to km²
                console.log(`\nArea: ${area.toFixed(2)} km²`);
            }

            console.log('=== END POLYGON ===\n');

        } catch (error) {
            console.error('Error printing polygon coordinates:', error);
        }
    }

    /**
     * Toggle polygon selection mode
     */
    togglePolygonSelection() {
        this.polygonSelectionEnabled = this.isChecked('polygon-select');

        if (this.polygonSelectionEnabled) {
            this.map.addControl(this.drawControl);
        } else {
            this.map.removeControl(this.drawControl);
        }
    }

    /**
     * Clear all selected polygons
     */
    clearSelectedPolygons() {
        this.drawnItems.clearLayers();
        this.selectedPolygons = [];
        this.polygonVersion += 1;
        this.resetAreaStatistics();
        this.charts?.onSelectionChange();
    }

    /**
     * Export all current polygons to console for future use
     */
    exportAllPolygonsToConsole() {
        if (this.selectedPolygons.length === 0) {
            console.log('No polygons to export');
            return;
        }

        console.log('\n=== EXPORTING ALL POLYGONS ===');
        console.log(`Total polygons: ${this.selectedPolygons.length}`);

        const allPolygonsData = [];

        this.selectedPolygons.forEach((polygon, index) => {
            try {
                const geoJSON = polygon.toGeoJSON();
                const coordinates = geoJSON.geometry.coordinates;
                const area = turf.area(geoJSON) / 1000000; // Convert to km²

                console.log(`\n--- Polygon ${index + 1} ---`);
                console.log('GeoJSON:', JSON.stringify(coordinates, null, 2));

                if (geoJSON.geometry.type === 'Polygon') {
                    const latLngArray = coordinates[0].map(coord => [coord[1], coord[0]]);
                    console.log('Leaflet format:', JSON.stringify(latLngArray, null, 2));
                    console.log(`Area: ${area.toFixed(2)} km²`);

                    allPolygonsData.push({
                        id: index + 1,
                        type: 'Polygon',
                        coordinates: coordinates,
                        leafletFormat: latLngArray,
                        area: parseFloat(area.toFixed(2))
                    });
                } else if (geoJSON.geometry.type === 'Rectangle') {
                    // Handle rectangles (which are also polygons in Leaflet)
                    const latLngArray = coordinates[0].map(coord => [coord[1], coord[0]]);
                    console.log('Rectangle Leaflet format:', JSON.stringify(latLngArray, null, 2));
                    console.log(`Area: ${area.toFixed(2)} km²`);

                    allPolygonsData.push({
                        id: index + 1,
                        type: 'Rectangle',
                        coordinates: coordinates,
                        leafletFormat: latLngArray,
                        area: parseFloat(area.toFixed(2))
                    });
                }
            } catch (error) {
                console.error(`Error processing polygon ${index + 1}:`, error);
            }
        });

        console.log('\n=== COMPLETE EXPORT DATA ===');
        console.log('Copy this for predefined areas:');
        console.log(JSON.stringify(allPolygonsData, null, 2));

        console.log('\n=== LEAFLET ARRAY FORMAT ===');
        console.log('For direct use in Leaflet:');
        const leafletPolygons = allPolygonsData.map(p => p.leafletFormat);
        console.log(JSON.stringify(leafletPolygons, null, 2));

        console.log('\n=== END EXPORT ===\n');
    }

    /**
     * Toggle ruler tool on/off
     */
    /**
     * Game tool: click a point on the map to open the hex wargame
     * (game/game.html) centered on that coordinate. Single-shot — the tool
     * turns itself off after launching the game in a new tab.
     */
    toggleGameTool() {
        const enabled = this.isChecked('game-tool');
        if (enabled) {
            this.map.getContainer().style.cursor = 'crosshair';
            if (!this.boundGameClickHandler) {
                this.boundGameClickHandler = this.gameClickHandler.bind(this);
            }
            this.map.on('click', this.boundGameClickHandler);
        } else {
            this.map.getContainer().style.cursor = '';
            if (this.boundGameClickHandler) {
                this.map.off('click', this.boundGameClickHandler);
            }
        }
    }

    gameClickHandler(e) {
        const { lat, lng } = e.latlng;
        const url = `game/game.html?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}`;
        window.open(url, '_blank');
        // Single-shot: disable the tool once a point has been picked
        const cb = this.getEl('game-tool');
        if (cb) cb.checked = false;
        this.toggleGameTool();
    }

    /**
     * 3D view frame: pick a size in the sidebar and a frame follows the cursor;
     * clicking opens that area in 3d-view.html. A more discoverable route than the
     * hex-tile click handler in hex-tiles.js, which stays as it is.
     *
     * Unlike the game tool this stays armed after a click, so several sectors can be
     * opened in a row. Esc, or setting the select back to Off, disarms it.
     */
    toggleView3dFrame() {
        const select = this.getEl('view3d-frame');
        const km = parseFloat(select?.value);
        const map = this.map;

        // always tear down first, so changing size simply re-arms at the new one
        if (this.view3dFrameLayer) {
            map.removeLayer(this.view3dFrameLayer);
            this.view3dFrameLayer = null;
        }
        if (this.boundView3dHandlers) {
            map.off('mousemove', this.boundView3dHandlers.move);
            map.off('click', this.boundView3dHandlers.click);
            document.removeEventListener('keydown', this.boundView3dHandlers.key);
            this.boundView3dHandlers = null;
        }
        if (!isFinite(km)) {                       // 'off'
            map.getContainer().style.cursor = '';
            return;
        }

        this.view3dFrameKm = km;
        map.getContainer().style.cursor = 'crosshair';
        // interactive:false so the frame never swallows the click that opens the view
        this.view3dFrameLayer = L.rectangle(this.view3dFrameBounds(map.getCenter(), km), {
            color: '#38bdf8', weight: 2, dashArray: '6 4', fill: true,
            fillColor: '#38bdf8', fillOpacity: 0.08, interactive: false
        }).addTo(map);

        this.boundView3dHandlers = {
            move: (e) => this.view3dFrameLayer?.setBounds(this.view3dFrameBounds(e.latlng, this.view3dFrameKm)),
            click: (e) => this.view3dFrameClickHandler(e),
            key: (e) => {
                if (e.key !== 'Escape') return;
                if (select) select.value = 'off';
                this.toggleView3dFrame();
            }
        };
        // dragging is deliberately left enabled — panning must still work while armed
        map.on('mousemove', this.boundView3dHandlers.move);
        map.on('click', this.boundView3dHandlers.click);
        document.addEventListener('keydown', this.boundView3dHandlers.key);
    }

    /**
     * Bounds of the area 3d-view.html will actually render around `latlng`.
     * Its scene is `size * 1000 + 1000` metres square (setSceneSize in js/3d/terrain.js),
     * so a "5 km" frame is drawn 6 km across and what you frame is what you get.
     * The projection matches js/3d/geo.js so the frame lines up with the 3D bbox.
     */
    view3dFrameBounds(latlng, km) {
        const M_PER_DEG_LAT = 111320;
        const half = (km * 1000 + 1000) / 2;
        const dLat = half / M_PER_DEG_LAT;
        const dLng = half / (M_PER_DEG_LAT * Math.cos(latlng.lat * Math.PI / 180));
        return L.latLngBounds(
            [latlng.lat - dLat, latlng.lng - dLng],
            [latlng.lat + dLat, latlng.lng + dLng]
        );
    }

    view3dFrameClickHandler(e) {
        const { lat, lng } = e.latlng;
        // same URL shape the hex-tile route uses (hex-tiles.js)
        const date = this.getEl('date-end')?.value || new Date().toISOString().slice(0, 10);
        window.open(
            `3d-view.html?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&size=${this.view3dFrameKm}&date=${date}`,
            '_blank');
    }

    /**
     * Box coordinates tool: click two opposite corners and the bounding box is
     * copied to the clipboard as `south,west,north,east` — the order Overpass
     * ({{bbox}}) uses, see Overpass.expandQuery(). Stays armed so several boxes
     * can be grabbed in a row; Esc or unchecking the toggle turns it off.
     */
    toggleBoxCoordsTool() {
        const map = this.map;

        if (!this.boundBoxCoordsHandlers) {
            this.boundBoxCoordsHandlers = {
                click: (e) => this.boxCoordsClickHandler(e),
                move: (e) => {
                    if (!this.boxCoordsFirst) return;
                    this.boxCoordsRect?.setBounds(L.latLngBounds(this.boxCoordsFirst, e.latlng));
                },
                key: (e) => {
                    if (e.key !== 'Escape') return;
                    const cb = this.getEl('box-coords-tool');
                    if (cb) cb.checked = false;
                    this.toggleBoxCoordsTool();
                }
            };
        }
        const h = this.boundBoxCoordsHandlers;

        if (this.isChecked('box-coords-tool')) {
            map.getContainer().style.cursor = 'crosshair';
            map.on('click', h.click);
            map.on('mousemove', h.move);
            document.addEventListener('keydown', h.key);
            this.setBoxCoordsHint('Click two opposite corners of the box.');
        } else {
            map.getContainer().style.cursor = '';
            map.off('click', h.click);
            map.off('mousemove', h.move);
            document.removeEventListener('keydown', h.key);
            this.clearBoxCoords();
            this.setBoxCoordsHint('');
        }
    }

    boxCoordsClickHandler(e) {
        // first click starts a fresh box, discarding the previous one
        if (!this.boxCoordsFirst) {
            this.clearBoxCoords();
            this.boxCoordsFirst = e.latlng;
            this.boxCoordsRect = L.rectangle(L.latLngBounds(e.latlng, e.latlng), {
                color: '#38bdf8', weight: 2, dashArray: '6 4',
                fillColor: '#38bdf8', fillOpacity: 0.08, interactive: false
            }).addTo(this.map);
            this.setBoxCoordsHint('Click the opposite corner\u2026');
            return;
        }

        const bounds = L.latLngBounds(this.boxCoordsFirst, e.latlng);
        this.boxCoordsRect?.setBounds(bounds);
        this.boxCoordsFirst = null;

        const text = [bounds.getSouth(), bounds.getWest(), bounds.getNorth(), bounds.getEast()]
            .map(v => v.toFixed(5)).join(',');
        this.lastBoxCoords = text;           // also used by automated verification
        this.copyToClipboard(text);
        this.setBoxCoordsHint(`Copied: ${text}`);
    }

    clearBoxCoords() {
        if (this.boxCoordsRect) {
            this.map.removeLayer(this.boxCoordsRect);
            this.boxCoordsRect = null;
        }
        this.boxCoordsFirst = null;
    }

    setBoxCoordsHint(text) {
        const el = this.getEl('box-coords-hint');
        if (!el) return;
        el.textContent = text;
        el.style.display = text ? 'block' : 'none';
    }

    /** Clipboard write, with a textarea fallback for file:// where the async API is blocked. */
    copyToClipboard(text) {
        const fallback = () => {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
        };
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).catch(fallback);
        } else {
            fallback();
        }
    }

    toggleRulerTool() {
        this.rulerEnabled = this.isChecked('ruler-tool');

        if (this.rulerEnabled) {
            // Enable ruler mode
            this.map.getContainer().style.cursor = 'crosshair';

            // Clear any existing ruler measurements
            this.clearRulerMeasurement();

            // Add click event listener for ruler
            if (!this.boundRulerClickHandler) {
                this.boundRulerClickHandler = this.rulerClickHandler.bind(this);
            }
            this.map.on('click', this.boundRulerClickHandler);

            // Show instructions
            console.log('Ruler tool enabled:');
            console.log('- Click to add measurement points');
            console.log('- Drag points to move them');
            console.log('- Press Escape to finish');
            console.log('- Total distance will be displayed');

            // Add keyboard listener for Escape key
            this.rulerKeyHandler = (e) => {
                if (e.key === 'Escape') {
                    this.finishRulerMeasurement();
                }
            };
            document.addEventListener('keydown', this.rulerKeyHandler);
        } else {
            // Disable ruler mode
            this.map.getContainer().style.cursor = '';
            if (this.boundRulerClickHandler) {
                this.map.off('click', this.boundRulerClickHandler);
            }

            if (this.rulerKeyHandler) {
                document.removeEventListener('keydown', this.rulerKeyHandler);
                this.rulerKeyHandler = null;
            }

            // Clear measurement
            this.clearRulerMeasurement();
        }
    }

    /**
     * Handle click events for ruler tool
     */
    rulerClickHandler(e) {
        if (!this.rulerEnabled) return;

        const latlng = e.latlng;

        // Add draggable marker at click point
        const marker = L.marker(latlng, {
            draggable: true,
            icon: L.divIcon({
                className: 'ruler-node',
                html: `<div style="width: 12px; height: 12px; background: white; border: 2px solid #FF0000; border-radius: 50%; cursor: move; box-shadow: 0 1px 4px rgba(0,0,0,0.3);"></div>`,
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            })
        }).addTo(this.map);

        this.rulerMarkers.push(marker);

        const updateRuler = () => {
            if (this.rulerMarkers.length === 0) return;
            this.rulerPoints = this.rulerMarkers.map(m => m.getLatLng());
            if (this.rulerPoints.length > 1) {
                if (!this.rulerPolyline) {
                    this.rulerPolyline = L.polyline(this.rulerPoints, {
                        color: '#FF0000',
                        weight: 3,
                        dashArray: '10, 5'
                    }).addTo(this.map);
                } else {
                    this.rulerPolyline.setLatLngs(this.rulerPoints);
                }
            } else if (this.rulerPoints.length === 1 && this.rulerPolyline) {
                this.map.removeLayer(this.rulerPolyline);
                this.rulerPolyline = null;
            }
            this.updateRulerDistance();
        };

        // Also update immediately
        updateRuler();

        // Update when dragged
        marker.on('drag', updateRuler);
    }



    /**
     * Calculate and display distance
     */
    updateRulerDistance() {
        if (this.rulerPoints.length === 0) return;

        let totalDistance = 0;
        const points = this.rulerPoints;

        // Calculate total distance
        for (let i = 0; i < points.length - 1; i++) {
            totalDistance += points[i].distanceTo(points[i + 1]);
        }

        // Convert to km
        const distanceKm = (totalDistance / 1000).toFixed(2);

        // When chained into 3+ points, also show the enclosed area
        let content = `${distanceKm} km`;
        if (points.length > 2) {
            const ring = points.map(p => [p.lng, p.lat]);
            ring.push(ring[0]);
            const areaKm2 = turf.area(turf.polygon([ring])) / 1e6;
            content += ` | ${areaKm2.toFixed(2)} km²`;
        }

        // Show tooltip at last point
        const lastPoint = points[points.length - 1];

        if (!this.rulerTooltip) {
            this.rulerTooltip = L.tooltip({
                permanent: true,
                direction: 'top',
                className: 'ruler-tooltip'
            })
                .setLatLng(lastPoint)
                .setContent(content)
                .addTo(this.map);
        } else {
            this.rulerTooltip
                .setLatLng(lastPoint)
                .setContent(content);
        }
    }

    /**
     * Finish ruler measurement
     */
    finishRulerMeasurement() {
        if (this.rulerPoints.length > 0) {
            this.updateRulerDistance(); // Final distance without preview
            console.log('Measurement complete');
        }

        // Keep the measurement visible but disable adding more points
        const rulerToggle = this.getEl('ruler-tool');
        if (rulerToggle) {
            rulerToggle.checked = false;
        }
        this.toggleRulerTool();
    }

    /**
     * Clear ruler measurement
     */
    clearRulerMeasurement() {
        // Remove polyline
        if (this.rulerPolyline) {
            this.map.removeLayer(this.rulerPolyline);
            this.rulerPolyline = null;
        }

        // Remove markers
        this.rulerMarkers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.rulerMarkers = [];

        // Remove tooltip
        if (this.rulerTooltip) {
            this.map.removeLayer(this.rulerTooltip);
            this.rulerTooltip = null;
        }

        // Clear points
        this.rulerPoints = [];
    }

    /**
     * SVG overlays letterbox inside the bounds box (preserveAspectRatio
     * "xMidYMid meet" centers the drawing with empty bars on aspect mismatch),
     * which desyncs the visible image from bounds-based georeferencing
     * (extraction, alignment). Normalize SVGs to preserveAspectRatio="none"
     * so they stretch to the bounds exactly like raster images.
     * Returns a blob URL for normalized SVGs, else the original URL.
     */
    async _normalizeOverlayUrl(url) {
        try {
            const isSvgUrl = /^data:image\/svg/i.test(url) || /\.svg([?#]|$)/i.test(url);
            let text = null;
            if (isSvgUrl || url.startsWith('blob:')) {
                const resp = await fetch(url);
                const blob = await resp.blob();
                if (isSvgUrl || blob.type.includes('svg')) {
                    text = await blob.text();
                }
            }
            if (!text || !/viewBox\s*=/.test(text)) return url;

            let normalized;
            if (/preserveAspectRatio\s*=/.test(text)) {
                normalized = text.replace(/preserveAspectRatio\s*=\s*["'][^"']*["']/,
                    'preserveAspectRatio="none"');
            } else {
                normalized = text.replace(/<svg\b/, '<svg preserveAspectRatio="none"');
            }
            return URL.createObjectURL(new Blob([normalized], { type: 'image/svg+xml' }));
        } catch (e) {
            console.warn('SVG normalization skipped:', e);
            return url;
        }
    }

    /**
     * Load custom image overlay
     */
    async loadImageOverlay() {
        let imageUrl = this.getEl('image-overlay-url')?.value?.trim();

        if (!imageUrl) {
            alert('Please enter an image URL');
            return;
        }

        imageUrl = await this._normalizeOverlayUrl(imageUrl);

        // Clear existing overlay
        this.clearImageOverlay();

        console.log('═'.repeat(60));
        console.log('Loading image overlay...');
        console.log(`URL: ${imageUrl}`);

        // Get current map bounds as default placement
        const bounds = this.map.getBounds();
        const south = bounds.getSouth();
        const west = bounds.getWest();
        const north = bounds.getNorth();
        const east = bounds.getEast();

        // Calculate center and size for initial placement (50% of visible area)
        const centerLat = (south + north) / 2;
        const centerLng = (west + east) / 2;
        const latSpan = (north - south) * 0.5;
        const lngSpan = (east - west) * 0.5;

        // Set initial bounds
        this.currentImageBounds = [
            [centerLat - latSpan / 2, centerLng - lngSpan / 2], // Southwest corner
            [centerLat + latSpan / 2, centerLng + lngSpan / 2]  // Northeast corner
        ];

        // Create image overlay
        this.customImageOverlay = L.imageOverlay(imageUrl, this.currentImageBounds, {
            opacity: 0.7,
            interactive: false
        }).addTo(this.map);
        if (imageUrl.startsWith('blob:')) {
            this.customImageObjectUrl = imageUrl;
        }

        // Log initial coordinates
        this.logImageCoordinates();

        console.log('✓ Image overlay loaded');
        console.log('Enable "Resize Mode" to adjust position and size');
        console.log('═'.repeat(60));

        // Show corner markers if resize mode is already enabled
        if (this.imageResizeMode) {
            this.showImageCornerMarkers();
        }
    }

    /**
     * Clear image overlay
     */
    clearImageOverlay() {
        // Clean up free shape state
        if (this._updateFreeTransformBound) {
            this.map.off('move zoom viewreset zoomend moveend rotate', this._updateFreeTransformBound);
            this._updateFreeTransformBound = null;
        }
        this.imageFreeShapeMode = false;
        this.imageFreeCorners = null;
        if (this.imageMeshWarp) {
            this.imageMeshWarp.destroy();
            this.imageMeshWarp = null;
        }
        this.imageMeshPoints = null;
        this.hideMeshMarkers();
        const warpSel = this.getEl('image-warp-points');
        if (warpSel) warpSel.value = '0';

        // Remove overlay
        if (this.customImageOverlay) {
            this.map.removeLayer(this.customImageOverlay);
            this.customImageOverlay = null;
        }
        if (this.customImageObjectUrl) {
            URL.revokeObjectURL(this.customImageObjectUrl);
            this.customImageObjectUrl = null;
        }

        // Remove corner markers
        this.hideImageCornerMarkers();

        this.currentImageBounds = null;

        console.log('Image overlay cleared');
    }

    /**
     * Commit the active (currently editable) image overlay to the saved list,
     * then free up the editing slot so a new image can be loaded. Saved images
     * stay on the map with their own opacity control and can be removed.
     */
    saveImageOverlay() {
        if (!this.customImageOverlay) {
            alert('Load an image first, then position it before saving');
            return;
        }

        // Capture warp state before tearing down editing mode
        const freeCorners = (this.imageFreeShapeMode && this.imageFreeCorners)
            ? this.imageFreeCorners.map(c => L.latLng(c.lat, c.lng))
            : null;
        const meshPoints = this.imageMeshPoints
            ? { n: this.imageMeshPoints.n, points: this.imageMeshPoints.points.map(p => L.latLng(p.lat, p.lng)) }
            : null;

        // Tear down editing handlers/markers without removing the layer itself
        if (this._updateFreeTransformBound) {
            this.map.off('move zoom viewreset zoomend moveend rotate', this._updateFreeTransformBound);
            this._updateFreeTransformBound = null;
        }
        this.hideImageCornerMarkers();
        this.hideMeshMarkers();

        // Reset edit toggles and re-enable map dragging
        const resizeToggle = this.getEl('enable-image-resize');
        if (resizeToggle) resizeToggle.checked = false;
        const warpSel = this.getEl('image-warp-points');
        if (warpSel) warpSel.value = '0';
        this.imageResizeMode = false;
        this.imageFreeShapeMode = false;
        if (this.map.dragging && !this.map.dragging.enabled()) {
            this.map.dragging.enable();
        }

        const opacity = parseInt(this.getEl('image-opacity-slider')?.value ?? '70', 10);

        const record = {
            id: this._nextImageOverlayId++,
            overlay: this.customImageOverlay,
            objectUrl: this.customImageObjectUrl,
            url: this.getEl('image-overlay-url')?.value?.trim() || '',
            bounds: this.currentImageBounds,
            opacity,
            freeCorners,
            meshPoints,
            meshWarp: null,
            freeHandler: null,
            _rafPending: false
        };

        // Mesh-warped images: hand the live renderer to the record (it owns it now)
        if (meshPoints && this.imageMeshWarp) {
            record.meshWarp = this.imageMeshWarp;
            record.meshWarp.setOpacity(opacity / 100);
            this.imageMeshWarp = null;
        }

        // Saved free-shaped images need their own persistent map handler to keep the
        // matrix3d transform aligned as the map is panned/zoomed.
        if (freeCorners) {
            record.freeHandler = () => {
                if (!record._rafPending) {
                    record._rafPending = true;
                    requestAnimationFrame(() => {
                        record._rafPending = false;
                        this._renderFreeTransform(record.overlay, record.bounds, record.freeCorners);
                    });
                }
            };
            this.map.on('move zoom viewreset zoomend moveend rotate', record.freeHandler);
            this._renderFreeTransform(record.overlay, record.bounds, record.freeCorners);
        }

        this.imageOverlayLayers.push(record);

        // Free the editing slot (keep the layer on the map)
        this.customImageOverlay = null;
        this.currentImageBounds = null;
        this.customImageObjectUrl = null;
        this.imageFreeCorners = null;
        this.imageMeshPoints = null;

        // Reset inputs for the next image
        const urlInput = this.getEl('image-overlay-url');
        if (urlInput) urlInput.value = '';
        const opacitySlider = this.getEl('image-opacity-slider');
        if (opacitySlider) opacitySlider.value = 70;
        this.setText('image-opacity-value', 70);

        this.renderImageOverlayList();
        console.log(`Image overlay saved (${this.imageOverlayLayers.length} total). Slot ready for a new image.`);
    }

    /**
     * Render the list of saved image overlays, each with its own opacity slider
     * and a remove button.
     */
    renderImageOverlayList() {
        const container = this.getEl('image-overlay-list');
        if (!container) return;

        container.innerHTML = '';

        this.imageOverlayLayers.forEach((rec, i) => {
            const shortLabel = rec.url ? rec.url.split('/').pop().split('?')[0].slice(0, 24) : `Image ${i + 1}`;

            const row = document.createElement('div');
            row.className = 'image-overlay-item';
            row.innerHTML = `
                <div class="image-overlay-item-head">
                    <span class="image-overlay-item-label" title="${rec.url}">${i + 1}. ${shortLabel}</span>
                    <button class="btn btn-sm btn-danger image-overlay-remove" data-id="${rec.id}">✕</button>
                </div>
                <label class="small-label">Opacity: <span class="image-overlay-op-val">${rec.opacity}</span>%</label>
                <input type="range" class="control-range image-overlay-op" min="0" max="100" value="${rec.opacity}" data-id="${rec.id}" />
            `;
            container.appendChild(row);
        });

        container.querySelectorAll('.image-overlay-op').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const id = parseInt(e.target.dataset.id, 10);
                const rec = this.imageOverlayLayers.find(r => r.id === id);
                if (!rec) return;
                rec.opacity = parseInt(e.target.value, 10);
                if (rec.meshWarp) {
                    rec.meshWarp.setOpacity(rec.opacity / 100);
                } else {
                    rec.overlay.setOpacity(rec.opacity / 100);
                }
                const valSpan = e.target.parentElement.querySelector('.image-overlay-op-val');
                if (valSpan) valSpan.textContent = rec.opacity;
            });
        });

        container.querySelectorAll('.image-overlay-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.removeImageOverlayLayer(parseInt(e.currentTarget.dataset.id, 10));
            });
        });
    }

    /**
     * Remove a saved image overlay by id.
     */
    removeImageOverlayLayer(id) {
        const idx = this.imageOverlayLayers.findIndex(r => r.id === id);
        if (idx === -1) return;

        const rec = this.imageOverlayLayers[idx];
        if (rec.freeHandler) {
            this.map.off('move zoom viewreset zoomend moveend rotate', rec.freeHandler);
        }
        if (rec.meshWarp) {
            rec.meshWarp.destroy();
        }
        if (rec.overlay) {
            this.map.removeLayer(rec.overlay);
        }
        if (rec.objectUrl) {
            URL.revokeObjectURL(rec.objectUrl);
        }

        this.imageOverlayLayers.splice(idx, 1);
        this.renderImageOverlayList();
    }

    // ── Session save/load ───────────────────────────────────

    static SESSION_TOGGLE_IDS = [
        'suriyak-overlay', 'ria-overlay', 'source-gsua', 'source-gsua-direction',
        'diff-area', 'diff-highlight', 'diff-no-base', 'features-diff',
        'feature-railways', 'feature-ditches', 'feature-motorlines', 'feature-waterways',
        'motorlines-type-highway', 'motorlines-type-primary', 'motorlines-type-tertiary', 'motorlines-type-bridge',
        'railways-type-rail', 'railways-type-station', 'railways-type-bridge',
        'waterways-type-river', 'waterways-type-stream',
        'forest-overlay', 'show-watermark',
        'show-settlements', 'show-regions', 'position-change',
        'hex-tiles', 'ru-shadow', 'show-date-overlay', 'custom-kml-overlay', 'overpass-overlay', 'firms-overlay',
        'event-heatmap', 'event-coverage', 'charts-panel-on', 'mgrs-grid'
    ];

    /** Heat ramps for the source heatmaps — dark to bright so hot spots pop
     *  against satellite imagery. Hue matches each feed's marker color. */
    // Saturated throughout, never approaching white — screen blending already
    // brightens, and a near-white peak would blend to white rather than purple
    static HEAT_GRADIENT_BLUE = { 0.2: '#1e3a8a', 0.5: '#1d4ed8', 0.8: '#2563eb', 1.0: '#3b82f6' };
    static HEAT_GRADIENT_RED = { 0.2: '#7f1d1d', 0.5: '#b91c1c', 0.8: '#dc2626', 1.0: '#ef4444' };

    /** Bin count that counts as full intensity. Normalizing against the largest
     *  bin instead would sink the long tail of single records to invisible. */
    static HEAT_FULL_INTENSITY = 3;

    /** Glow radius in pixels at HEAT_REF_ZOOM. leaflet.heat's radius is in
     *  screen pixels, so a fixed value breaks continuous ridges into isolated
     *  dots as you zoom in and the points spread apart. */
    static HEAT_BASE_RADIUS = 25;
    static HEAT_REF_ZOOM = 8;
    /** Growth per zoom step. 1.0 would hold the ground footprint constant but
     *  balloons to unusable blur by z12; 0.55 keeps ridges joined without it. */
    static HEAT_ZOOM_EXPONENT = 0.55;
    /** Capped well below the growth curve: past ~z11 an ever-larger radius just
     *  washes the viewport, and genuinely isolated strikes should read as
     *  isolated rather than being smeared into a false ridge. */
    static HEAT_RADIUS_RANGE = [10, 60];

    /** Frontline tactical regions — the subset of regionPolygons used for
     *  per-region breakdowns (excludes the overlapping Cyrillic directions). */
    static TACTICAL_REGIONS = [
        'Kharkiv', 'Kupiansk', 'Lyman', 'Siversk', 'Kramatorsk', 'Toretsk',
        'Pokrovsk', 'Novopavlivka', 'Gulyaipole', 'Orikhiv', 'Prydniprovske', 'Kursk'
    ];

    /** Territorial-control overlays the selection statistics can speak for, in
     *  priority order. Each non-DeepState entry names the dashboard field its
     *  toggle fills with the absolute RU-held union at the end date. */
    static CONTROL_SOURCES = [
        { key: 'deep', label: 'DeepState' },
        { key: 'suriyak', label: 'Suriyak', toggle: 'suriyak-overlay', merged: 'suriyakMergedPolygon' },
        { key: 'ria', label: 'RIA', toggle: 'ria-overlay', merged: 'riaMergedPolygon' },
        { key: 'customKml', label: 'Custom KML', toggle: 'custom-kml-overlay', merged: 'customKmlMergedPolygon' },
        { key: 'extracted', label: 'Extracted Zones', merged: 'extractedMergedPolygon' }
    ];

    /**
     * Snapshot the current session (view, dates, layers, drawings, MapUML,
     * image overlays, custom KML) as a plain JSON-serializable object.
     */
    serializeSession() {
        const center = this.map.getCenter();
        const toggles = {};
        for (const id of AttackMapDashboard.SESSION_TOGGLE_IDS) {
            const el = this.getEl(id);
            if (el) toggles[id] = el.checked;
        }
        return {
            version: 1,
            savedAt: new Date().toISOString(),
            view: { lat: center.lat, lng: center.lng, zoom: this.map.getZoom() },
            dates: {
                min: this.minDate ? this.minDate.toISOString() : null,
                max: this.maxDate ? this.maxDate.toISOString() : null,
                start: this.startDate ? this.startDate.toISOString() : null,
                end: this.endDate ? this.endDate.toISOString() : null
            },
            basemap: this.getEl('map-style')?.value ?? null,
            topoMode: this.getEl('topo-mode')?.value ?? 'off',
            markerMode: this.markerDisplayMode(),
            toggles,
            drawings: this.drawTool ? this.drawTool.shapes : [],
            mapUml: this.getEl('map-uml-input')?.value ?? '',
            poster: this.poster ? this.poster.serialize() : null,
            charts: this.charts ? this.charts.serialize() : null,
            imageOverlays: this.imageOverlayLayers
                .filter(rec => rec.url && !rec.url.startsWith('blob:'))
                .map(rec => ({
                    url: rec.url,
                    bounds: rec.bounds,
                    opacity: rec.opacity,
                    freeCorners: rec.freeCorners
                        ? rec.freeCorners.map(c => ({ lat: c.lat, lng: c.lng }))
                        : null,
                    meshPoints: rec.meshPoints
                        ? { n: rec.meshPoints.n, points: rec.meshPoints.points.map(p => ({ lat: p.lat, lng: p.lng })) }
                        : null
                })),
            customKmlUrl: this.getEl('custom-kml-url')?.value?.trim() || '',
            overpassQuery: this.getEl('overpass-query')?.value?.trim() || ''
        };
    }

    /**
     * Restore a session snapshot produced by serializeSession(). Applies
     * basemap, dates, viewport, layer toggles (via their existing change
     * handlers), drawings, MapUML, image overlays and custom KML. Missing
     * fields are skipped so older/partial files still load.
     */
    async restoreSession(state) {
        if (!state || typeof state !== 'object' || state.version !== 1) {
            throw new Error('Unsupported session file format');
        }

        if (state.basemap && this.mapStyles[state.basemap]) {
            const sel = this.getEl('map-style');
            if (sel && sel.value !== state.basemap) {
                sel.value = state.basemap;
                sel.dispatchEvent(new Event('change'));
            }
        }

        if (state.topoMode) {
            const topoSel = this.getEl('topo-mode');
            if (topoSel && topoSel.value !== state.topoMode) {
                topoSel.value = state.topoMode;
                topoSel.dispatchEvent(new Event('change'));
            }
        }

        if (state.markerMode) {
            const markerSel = this.getEl('marker-display');
            if (markerSel && markerSel.value !== state.markerMode) {
                markerSel.value = state.markerMode;
                markerSel.dispatchEvent(new Event('change'));
            }
        }

        if (state.dates?.min && state.dates?.max) {
            this.minDate = new Date(state.dates.min);
            this.maxDate = new Date(state.dates.max);
            const ds = this.getEl('date-start');
            if (ds) ds.valueAsDate = this.minDate;
            const de = this.getEl('date-end');
            if (de) de.valueAsDate = this.maxDate;
            this.initSlider(this.minDate, this.maxDate,
                state.dates.start ? new Date(state.dates.start) : 0,
                state.dates.end ? new Date(state.dates.end) : 0);
        }

        if (state.view) {
            this.map.setView([state.view.lat, state.view.lng], state.view.zoom);
        }

        // before the toggle pass — 'charts-panel-on' lives in it and triggers the
        // first render, which needs the restored card set already in place
        if ('charts' in state && this.charts) this.charts.restore(state.charts);

        if (state.toggles) {
            for (const [id, checked] of Object.entries(state.toggles)) {
                if (id === 'custom-kml-overlay') continue; // handled with the KML URL below
                if (id === 'overpass-overlay') continue;   // handled with the query below
                const el = this.getEl(id);
                if (el && typeof checked === 'boolean' && el.checked !== checked) {
                    el.checked = checked;
                    el.dispatchEvent(new Event('change'));
                }
            }
        }

        if (Array.isArray(state.drawings) && this.drawTool) {
            this.drawTool.shapes = state.drawings;
            this.drawTool._render();
        }

        if (state.mapUml) {
            const uml = this.getEl('map-uml-input');
            if (uml) uml.value = state.mapUml;
            if (this.mapUmlEngine) {
                await this.mapUmlEngine.renderScript(state.mapUml);
            }
        }

        // after drawings, so an auto-derived legend sees the restored shapes
        if ('poster' in state && this.poster) this.poster.restore(state.poster);

        if (Array.isArray(state.imageOverlays)) {
            for (const saved of state.imageOverlays) {
                if (saved?.url && saved?.bounds) await this._restoreImageOverlay(saved);
            }
            this.renderImageOverlayList();
        }

        if (state.customKmlUrl) {
            const input = this.getEl('custom-kml-url');
            if (input) input.value = state.customKmlUrl;
            if (state.toggles?.['custom-kml-overlay']) {
                const cb = this.getEl('custom-kml-overlay');
                if (cb) cb.checked = true;
                await this.layers.loadCustomKml(state.customKmlUrl);
            }
        }

        if (state.overpassQuery) {
            const input = this.getEl('overpass-query');
            if (input) input.value = state.overpassQuery;
            // The result is not serialized — re-run the query to get it back,
            // the same trade-off customKmlUrl makes by refetching its URL
            if (state.toggles?.['overpass-overlay']) {
                await this.overpass.run(state.overpassQuery);
            }
        }

        console.log('Session restored', state.savedAt ? `(saved ${state.savedAt})` : '');
    }

    /**
     * Rebuild a saved image overlay record from its serialized form,
     * mirroring the record structure created by saveImageOverlay().
     */
    async _restoreImageOverlay(saved) {
        const opacity = Number.isFinite(saved.opacity) ? saved.opacity : 70;
        const hasMesh = saved.meshPoints?.points?.length > 0;
        const displayUrl = await this._normalizeOverlayUrl(saved.url);
        const overlay = L.imageOverlay(displayUrl, saved.bounds, {
            opacity: hasMesh ? 0 : opacity / 100, // mesh canvas replaces the flat image
            interactive: false
        }).addTo(this.map);

        const record = {
            id: this._nextImageOverlayId++,
            overlay,
            objectUrl: displayUrl !== saved.url ? displayUrl : null,
            url: saved.url,
            bounds: saved.bounds,
            opacity,
            freeCorners: saved.freeCorners
                ? saved.freeCorners.map(c => L.latLng(c.lat, c.lng))
                : null,
            meshPoints: hasMesh
                ? { n: saved.meshPoints.n, points: saved.meshPoints.points.map(p => L.latLng(p.lat, p.lng)) }
                : null,
            meshWarp: null,
            freeHandler: null,
            _rafPending: false
        };

        if (record.meshPoints) {
            record.meshWarp = new ImageMeshWarp(this.map, displayUrl, record.meshPoints);
            record.meshWarp.setOpacity(opacity / 100);
        }

        if (record.freeCorners) {
            record.freeHandler = () => {
                if (!record._rafPending) {
                    record._rafPending = true;
                    requestAnimationFrame(() => {
                        record._rafPending = false;
                        this._renderFreeTransform(record.overlay, record.bounds, record.freeCorners);
                    });
                }
            };
            this.map.on('move zoom viewreset zoomend moveend rotate', record.freeHandler);
            this._renderFreeTransform(record.overlay, record.bounds, record.freeCorners);
        }

        this.imageOverlayLayers.push(record);
    }

    /**
     * Toggle image resize mode
     */
    toggleImageResizeMode() {
        this.imageResizeMode = this.isChecked('enable-image-resize');

        if (this.imageResizeMode) {
            if (!this.customImageOverlay) {
                alert('Please load an image overlay first');
                const resizeToggle = this.getEl('enable-image-resize');
                if (resizeToggle) {
                    resizeToggle.checked = false;
                }
                this.imageResizeMode = false;
                return;
            }

            console.log('Image resize mode enabled');
            console.log('- Drag CORNERS to resize (scale)');
            console.log('- Drag CENTER marker to move entire image');
            console.log('- Map dragging is DISABLED in resize mode');

            // Disable map dragging
            this.map.dragging.disable();

            this.showImageCornerMarkers();
        } else {
            console.log('Image resize mode disabled');

            // If a warp mode was active, flatten it first
            if (this.imageFreeShapeMode || this.imageMeshPoints) {
                const warpSel = this.getEl('image-warp-points');
                if (warpSel) warpSel.value = '0';
                this.setImageWarpPoints(0);
            }

            // Re-enable map dragging
            this.map.dragging.enable();

            this.hideImageCornerMarkers();
        }
    }

    /**
     * Show draggable corner markers for image overlay
     */
    showImageCornerMarkers() {
        if (!this.currentImageBounds) return;

        // Hide existing markers
        this.hideImageCornerMarkers();

        const [[south, west], [north, east]] = this.currentImageBounds;

        // Calculate center
        const centerLat = (south + north) / 2;
        const centerLng = (west + east) / 2;

        // Create CENTER marker for moving entire image
        const centerMarker = L.marker([centerLat, centerLng], {
            draggable: true,
            icon: L.divIcon({
                className: 'image-center-marker',
                html: `<div style="width: 24px; height: 24px; background: #0066FF; border: 3px solid white; border-radius: 50%; cursor: move; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            })
        }).addTo(this.map);

        centerMarker.isCenter = true;
        centerMarker.originalBounds = JSON.parse(JSON.stringify(this.currentImageBounds));

        centerMarker.on('drag', () => {
            this.moveImageOverlay(centerMarker);
        });

        centerMarker.on('dragend', () => {
            this.moveImageOverlay(centerMarker);
            // Update original bounds so the next drag starts from the current position
            if (this.imageFreeShapeMode && this.imageFreeCorners) {
                const lats = this.imageFreeCorners.map(c => c.lat);
                const lngs = this.imageFreeCorners.map(c => c.lng);
                const cLat = (Math.min(...lats) + Math.max(...lats)) / 2;
                const cLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
                centerMarker.originalBounds = [[cLat, cLng], [cLat, cLng]];
            } else {
                centerMarker.originalBounds = JSON.parse(JSON.stringify(this.currentImageBounds));
            }
            this.logImageCoordinates();
        });

        this.imageCornerMarkers.push(centerMarker);

        // Create markers for all 4 corners
        const corners = [
            { lat: south, lng: west, name: 'SW', index: 0 },
            { lat: south, lng: east, name: 'SE', index: 1 },
            { lat: north, lng: east, name: 'NE', index: 2 },
            { lat: north, lng: west, name: 'NW', index: 3 }
        ];

        corners.forEach((corner) => {
            const marker = L.marker([corner.lat, corner.lng], {
                draggable: true,
                icon: L.divIcon({
                    className: 'image-corner-marker',
                    html: `<div style="width: 16px; height: 16px; background: #FF0000; border: 2px solid white; border-radius: 50%; cursor: nwse-resize; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                })
            }).addTo(this.map);

            marker.cornerIndex = corner.index;
            marker.cornerName = corner.name;

            // Add drag event listener for corners
            marker.on('drag', () => {
                if (this.imageFreeShapeMode) {
                    this.imageFreeCorners[marker.cornerIndex] = marker.getLatLng();
                    this._updateFreeShapeCenterMarker();
                    this.updateFreeShapeTransform();
                } else {
                    this.resizeImageOverlay(marker);
                }
            });

            marker.on('dragend', () => {
                if (this.imageFreeShapeMode) {
                    this.imageFreeCorners[marker.cornerIndex] = marker.getLatLng();
                    this._updateFreeShapeCenterMarker();
                    this.updateFreeShapeTransform();
                } else {
                    this.resizeImageOverlay(marker);
                }
                this.logImageCoordinates();
            });

            this.imageCornerMarkers.push(marker);
        });
    }

    /**
     * Hide corner markers
     */
    hideImageCornerMarkers() {
        this.imageCornerMarkers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.imageCornerMarkers = [];
    }

    /**
     * Move entire image overlay by dragging center marker
     */
    moveImageOverlay(centerMarker) {
        const newCenter = centerMarker.getLatLng();
        const [[origSouth, origWest], [origNorth, origEast]] = centerMarker.originalBounds;

        const origCenterLat = (origSouth + origNorth) / 2;
        const origCenterLng = (origWest + origEast) / 2;

        const offsetLat = newCenter.lat - origCenterLat;
        const offsetLng = newCenter.lng - origCenterLng;

        if (this.imageFreeShapeMode && this.imageFreeCorners) {
            // Translate all 4 free corners by the same offset
            this.imageFreeCorners = this.imageFreeCorners.map(c =>
                L.latLng(c.lat + offsetLat, c.lng + offsetLng)
            );
            this.updateFreeShapeTransform();

            // Update corner markers (skip center at index 0)
            if (this.imageCornerMarkers.length === 5) {
                this.imageCornerMarkers[1].setLatLng(this.imageFreeCorners[0]); // SW
                this.imageCornerMarkers[2].setLatLng(this.imageFreeCorners[1]); // SE
                this.imageCornerMarkers[3].setLatLng(this.imageFreeCorners[2]); // NE
                this.imageCornerMarkers[4].setLatLng(this.imageFreeCorners[3]); // NW
            }
        } else {
            const south = origSouth + offsetLat;
            const north = origNorth + offsetLat;
            const west = origWest + offsetLng;
            const east = origEast + offsetLng;

            this.currentImageBounds = [[south, west], [north, east]];

            if (this.customImageOverlay) {
                this.customImageOverlay.setBounds(this.currentImageBounds);
            }

            if (this.imageCornerMarkers.length === 5) {
                this.imageCornerMarkers[1].setLatLng([south, west]); // SW
                this.imageCornerMarkers[2].setLatLng([south, east]); // SE
                this.imageCornerMarkers[3].setLatLng([north, east]); // NE
                this.imageCornerMarkers[4].setLatLng([north, west]); // NW
            }
        }
    }

    /**
     * Resize image overlay by dragging corner markers
     */
    resizeImageOverlay(draggedMarker) {
        const newPos = draggedMarker.getLatLng();
        const [[south, west], [north, east]] = this.currentImageBounds;

        let newSouth = south;
        let newNorth = north;
        let newWest = west;
        let newEast = east;

        // Update bounds based on which corner is being dragged
        switch (draggedMarker.cornerIndex) {
            case 0: // SW corner
                newSouth = newPos.lat;
                newWest = newPos.lng;
                break;
            case 1: // SE corner
                newSouth = newPos.lat;
                newEast = newPos.lng;
                break;
            case 2: // NE corner
                newNorth = newPos.lat;
                newEast = newPos.lng;
                break;
            case 3: // NW corner
                newNorth = newPos.lat;
                newWest = newPos.lng;
                break;
        }

        // Ensure south < north and west < east (prevent flipping)
        if (newSouth >= newNorth) {
            return; // Don't allow flipping vertically
        }
        if (newWest >= newEast) {
            return; // Don't allow flipping horizontally
        }

        // Update bounds
        this.currentImageBounds = [[newSouth, newWest], [newNorth, newEast]];

        // Update image overlay
        if (this.customImageOverlay) {
            this.customImageOverlay.setBounds(this.currentImageBounds);
        }

        // Update all corner markers and center marker
        if (this.imageCornerMarkers.length === 5) {
            // Update center marker
            const centerLat = (newSouth + newNorth) / 2;
            const centerLng = (newWest + newEast) / 2;
            this.imageCornerMarkers[0].setLatLng([centerLat, centerLng]);
            this.imageCornerMarkers[0].originalBounds = JSON.parse(JSON.stringify(this.currentImageBounds));

            // Update corner markers
            this.imageCornerMarkers[1].setLatLng([newSouth, newWest]); // SW
            this.imageCornerMarkers[2].setLatLng([newSouth, newEast]); // SE
            this.imageCornerMarkers[3].setLatLng([newNorth, newEast]); // NE
            this.imageCornerMarkers[4].setLatLng([newNorth, newWest]); // NW
        }
    }

    /**
     * Switch the image warp mode: 0 = flat rect, 4 = perspective (matrix3d
     * free shape), 9/16 = draggable bilinear mesh. The new control points are
     * sampled from the current warp so the image never jumps when switching.
     */
    setImageWarpPoints(count) {
        const sel = this.getEl('image-warp-points');
        if (count > 0 && (!this.customImageOverlay || !this.currentImageBounds)) {
            alert('Please load an image overlay first');
            if (sel) sel.value = '0';
            return;
        }
        if (count > 0 && !this.imageResizeMode) {
            const resizeToggle = this.getEl('enable-image-resize');
            if (resizeToggle) resizeToggle.checked = true;
            this.toggleImageResizeMode();
        }

        // Sample the current warp before tearing it down
        const proj = this.imageExtractor._makeProjector({
            bounds: this.currentImageBounds,
            freeCorners: this.imageFreeCorners,
            meshPoints: this.imageMeshPoints
        });
        const toLL = (u, v) => {
            const [lng, lat] = proj.fwd(u, v);
            return L.latLng(lat, lng);
        };

        // Tear down free-shape state
        if (this._updateFreeTransformBound) {
            this.map.off('move zoom viewreset zoomend moveend rotate', this._updateFreeTransformBound);
            this._updateFreeTransformBound = null;
        }
        this.imageFreeShapeMode = false;
        this.imageFreeCorners = null;
        // Tear down mesh state
        if (this.imageMeshWarp) {
            this.imageMeshWarp.destroy();
            this.imageMeshWarp = null;
        }
        this.imageMeshPoints = null;
        this.hideMeshMarkers();

        const el = this.customImageOverlay ? this.customImageOverlay.getElement() : null;

        if (count === 0) {
            if (this.customImageOverlay) {
                // Flatten: rect bounds = bbox of the sampled warp corners
                const cs = [toLL(0, 0), toLL(1, 0), toLL(1, 1), toLL(0, 1)];
                const lats = cs.map(c => c.lat);
                const lngs = cs.map(c => c.lng);
                this.currentImageBounds = [
                    [Math.min(...lats), Math.min(...lngs)],
                    [Math.max(...lats), Math.max(...lngs)]
                ];
                if (el) el.style.transform = '';
                this.customImageOverlay.setOpacity(parseInt(this.getEl('image-opacity-slider')?.value ?? '70', 10) / 100);
                this.customImageOverlay.setBounds(this.currentImageBounds);
            }
            if (this.imageResizeMode) this.showImageCornerMarkers();
            return;
        }

        if (count === 4) {
            this.imageFreeShapeMode = true;
            // [sw, se, ne, nw] — v runs north(0) → south(1)
            this.imageFreeCorners = [toLL(0, 1), toLL(1, 1), toLL(1, 0), toLL(0, 0)];
            this.customImageOverlay.setOpacity(parseInt(this.getEl('image-opacity-slider')?.value ?? '70', 10) / 100);

            this._updateFreeTransformBound = () => {
                if (!this._freeTransformRafPending) {
                    this._freeTransformRafPending = true;
                    requestAnimationFrame(() => {
                        this._freeTransformRafPending = false;
                        this.updateFreeShapeTransform();
                    });
                }
            };
            this.map.on('move zoom viewreset zoomend moveend rotate', this._updateFreeTransformBound);
            this.updateFreeShapeTransform();

            if (this.imageResizeMode) {
                this.showImageCornerMarkers();
                // reposition markers onto the (possibly warped) corners
                if (this.imageCornerMarkers.length === 5) {
                    for (let i = 0; i < 4; i++) {
                        this.imageCornerMarkers[i + 1].setLatLng(this.imageFreeCorners[i]);
                    }
                    this._updateFreeShapeCenterMarker();
                }
            }
            return;
        }

        // 9 / 16 → n×n mesh
        const n = count === 9 ? 3 : 4;
        const points = [];
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                points.push(toLL(c / (n - 1), r / (n - 1)));
            }
        }
        this.imageMeshPoints = { n, points };

        if (el) {
            el.style.transform = '';
            el.style.opacity = '0'; // mesh canvas replaces the flat image
        }
        this.hideImageCornerMarkers(); // rect resize handles are meaningless in mesh mode

        this.imageMeshWarp = new ImageMeshWarp(this.map, this.customImageOverlay._url, this.imageMeshPoints);
        this.imageMeshWarp.setOpacity(parseInt(this.getEl('image-opacity-slider')?.value ?? '70', 10) / 100);
        this.showMeshMarkers();
    }

    showMeshMarkers() {
        this.hideMeshMarkers();
        if (!this.imageMeshPoints) return;
        const { points } = this.imageMeshPoints;

        // Blue center mover (translates the whole mesh)
        const centroid = L.latLng(
            points.reduce((s, p) => s + p.lat, 0) / points.length,
            points.reduce((s, p) => s + p.lng, 0) / points.length
        );
        const centerMarker = L.marker(centroid, {
            draggable: true,
            icon: L.divIcon({
                className: 'image-center-marker',
                html: `<div style="width: 24px; height: 24px; background: #0066FF; border: 3px solid white; border-radius: 50%; cursor: move; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            })
        }).addTo(this.map);
        centerMarker._prev = centroid;
        centerMarker.on('drag', () => {
            const cur = centerMarker.getLatLng();
            const dLat = cur.lat - centerMarker._prev.lat;
            const dLng = cur.lng - centerMarker._prev.lng;
            centerMarker._prev = cur;
            this.imageMeshPoints.points = this.imageMeshPoints.points.map(
                p => L.latLng(p.lat + dLat, p.lng + dLng)
            );
            if (this.imageMeshWarp) this.imageMeshWarp.setMesh(this.imageMeshPoints);
            this.imageMeshMarkers.forEach(m => {
                if (m.meshIndex != null) m.setLatLng(this.imageMeshPoints.points[m.meshIndex]);
            });
        });
        this.imageMeshMarkers.push(centerMarker);

        points.forEach((p, i) => {
            const marker = L.marker(p, {
                draggable: true,
                icon: L.divIcon({
                    className: 'image-corner-marker',
                    html: `<div style="width: 14px; height: 14px; background: #FF0000; border: 2px solid white; border-radius: 50%; cursor: move; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
                    iconSize: [14, 14],
                    iconAnchor: [7, 7]
                })
            }).addTo(this.map);
            marker.meshIndex = i;
            marker.on('drag', () => {
                this.imageMeshPoints.points[i] = marker.getLatLng();
                if (this.imageMeshWarp) this.imageMeshWarp.setMesh(this.imageMeshPoints);
            });
            this.imageMeshMarkers.push(marker);
        });
    }

    hideMeshMarkers() {
        this.imageMeshMarkers.forEach(m => this.map.removeLayer(m));
        this.imageMeshMarkers = [];
    }

    updateFreeShapeTransform() {
        if (!this.customImageOverlay || !this.imageFreeCorners || !this.currentImageBounds) return;
        this._renderFreeTransform(this.customImageOverlay, this.currentImageBounds, this.imageFreeCorners);
    }

    /**
     * Apply a perspective (matrix3d) transform to an image overlay element so its
     * rectangular bounds are warped onto four arbitrary free-shape corners. Works on
     * any overlay/bounds/corners — used both for the active image and saved ones.
     */
    _renderFreeTransform(overlay, bounds, corners) {
        if (!overlay || !corners || !bounds) return;

        const el = overlay.getElement();
        if (!el) return;

        // Use layer points (pane coordinate system) — Leaflet positions the element via
        // translate3d(layerPoint.x, layerPoint.y, 0), so the CSS transform we apply must
        // also use absolute layer coordinates to include the positioning translation.
        const [[south, west], [north, east]] = bounds;
        const nwPt = this.map.latLngToLayerPoint(L.latLng(north, west));
        const sePt = this.map.latLngToLayerPoint(L.latLng(south, east));

        const srcW = sePt.x - nwPt.x;
        const srcH = sePt.y - nwPt.y;
        if (srcW <= 0 || srcH <= 0) return;

        // Destination in absolute layer coordinates — matrix3d replaces Leaflet's translate,
        // so it must encode the full position (not relative to element top-left).
        const toLayers = (latlng) => {
            const pt = this.map.latLngToLayerPoint(latlng);
            return [pt.x, pt.y];
        };

        const [sw, se, ne, nw] = corners;
        const tlPt = toLayers(nw); // NW → top-left
        const trPt = toLayers(ne); // NE → top-right
        const brPt = toLayers(se); // SE → bottom-right
        const blPt = toLayers(sw); // SW → bottom-left

        el.style.transformOrigin = '0 0';
        el.style.transform = this._computeMatrix3d(srcW, srcH, tlPt, trPt, brPt, blPt);
    }

    _computeMatrix3d(srcW, srcH, tl, tr, br, bl) {
        function adj(m) {
            return [
                m[4]*m[8]-m[5]*m[7], m[2]*m[7]-m[1]*m[8], m[1]*m[5]-m[2]*m[4],
                m[5]*m[6]-m[3]*m[8], m[0]*m[8]-m[2]*m[6], m[2]*m[3]-m[0]*m[5],
                m[3]*m[7]-m[4]*m[6], m[1]*m[6]-m[0]*m[7], m[0]*m[4]-m[1]*m[3]
            ];
        }
        function multmm(a, b) {
            const c = Array(9);
            for (let i = 3; i--;)
                for (let j = 3; j--;) {
                    let v = 0;
                    for (let k = 3; k--;) v += a[3*i+k] * b[3*k+j];
                    c[3*i+j] = v;
                }
            return c;
        }
        function multmv(m, v) {
            return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2], m[3]*v[0]+m[4]*v[1]+m[5]*v[2], m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
        }
        function basisToPoints(x1,y1,x2,y2,x3,y3,x4,y4) {
            const m = [x1,x2,x3, y1,y2,y3, 1,1,1];
            const v = multmv(adj(m), [x4,y4,1]);
            return multmm(m, [v[0],0,0, 0,v[1],0, 0,0,v[2]]);
        }
        const src = basisToPoints(0,0, srcW,0, srcW,srcH, 0,srcH);
        const dst = basisToPoints(tl[0],tl[1], tr[0],tr[1], br[0],br[1], bl[0],bl[1]);
        const m = multmm(dst, adj(src));
        for (let i = 0; i < 9; i++) m[i] /= m[8];
        // CSS matrix3d is column-major 4x4 embedding of 3x3 homography
        return `matrix3d(${m[0]},${m[3]},0,${m[6]}, ${m[1]},${m[4]},0,${m[7]}, 0,0,1,0, ${m[2]},${m[5]},0,1)`;
    }

    _updateFreeShapeCenterMarker() {
        if (!this.imageFreeCorners || this.imageCornerMarkers.length < 1) return;
        const lats = this.imageFreeCorners.map(c => c.lat);
        const lngs = this.imageFreeCorners.map(c => c.lng);
        const cLat = (Math.min(...lats) + Math.max(...lats)) / 2;
        const cLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
        this.imageCornerMarkers[0].setLatLng([cLat, cLng]);
        this.imageCornerMarkers[0].originalBounds = [[cLat, cLng], [cLat, cLng]];
    }

    /**
     * Update image overlay opacity
     */
    updateImageOpacity(opacityValue) {
        if (!this.customImageOverlay) return;

        // Convert 0-100 to 0-1
        const opacity = opacityValue / 100;

        // Update overlay opacity (mesh canvas replaces the img in mesh mode)
        if (this.imageMeshWarp) {
            this.imageMeshWarp.setOpacity(opacity);
        } else {
            this.customImageOverlay.setOpacity(opacity);
        }

        // Update display value
        this.setText('image-opacity-value', opacityValue);
    }

    /**
     * Log image overlay coordinates to console
     */
    logImageCoordinates() {
        if (!this.currentImageBounds) return;

        const [[south, west], [north, east]] = this.currentImageBounds;

        console.log('\n' + '─'.repeat(60));
        console.log('IMAGE OVERLAY COORDINATES:');
        console.log('─'.repeat(60));
        console.log('Southwest corner:', { lat: south.toFixed(6), lng: west.toFixed(6) });
        console.log('Northeast corner:', { lat: north.toFixed(6), lng: east.toFixed(6) });
        console.log('');
        console.log('Bounds array (for Leaflet):');
        console.log(JSON.stringify(this.currentImageBounds, null, 2));
        console.log('');
        console.log('Alternative format:');
        console.log(`South: ${south.toFixed(6)}, West: ${west.toFixed(6)}`);
        console.log(`North: ${north.toFixed(6)}, East: ${east.toFixed(6)}`);
        console.log('─'.repeat(60) + '\n');
    }

    /**
     * Reset area statistics display
     */
    resetAreaStatistics() {
        const ids = [
            'selected-area',
            'selected-population',
            'captured-in-selection',
            'captured-population',
            'highlighted-in-selection',
            'grayed-in-selection',
            'frontline-length',
            'capture-percentage',
            'shadow-population',
            'unoccupied-area',
            'unoccupied-population'
        ];
        ids.forEach(id => {
            this.setText(id, '0');
        });
        this.setText('selected-population-label', 'Pop (selected)');
        this.setStatusBarSource(null);
    }

    /** Name the overlay the selection figures came from, so a Suriyak number is
     *  never read as a DeepState one. Tooltip only — the bar has no room. */
    setStatusBarSource(label) {
        const bar = document.querySelector('.status-bar');
        if (!bar) return;
        if (label) bar.setAttribute('title', `Territory stats source: ${label}`);
        else bar.removeAttribute('title');
    }

    /**
     * Calculate statistics for selected area
     */
    async calculateSelectedAreaStatistics() {
        TerritoryStatus.set(this, 'selection', '');
        this.charts?.onSelectionChange();
        if (this.selectedPolygons.length === 0) {
            this.resetAreaStatistics();
            return;
        }

        // Add loading state to UI
        const loaderHTML = '<span style="display:inline-block;width:12px;height:12px;border:2px solid rgba(255,255,255,0.3);border-radius:50%;border-top-color:#fff;animation:btn-spin 0.8s linear infinite;"></span>';
        const ids = [
            'selected-area', 'selected-population', 'captured-in-selection',
            'captured-population', 'highlighted-in-selection', 'grayed-in-selection',
            'frontline-length', 'capture-percentage', 'shadow-population'
        ];
        ids.forEach(id => this.setHTML(id, loaderHTML));

        // Yield to allow the browser to paint loaders
        await new Promise(resolve => setTimeout(resolve, 50));

        // Calculate total selected area
        let totalSelectedArea = 0;
        let totalSelectedPopulation = 0;
        let capturedPopulation = 0;
        let shadowZonePopulation = 0;
        const selectedGeoJSONs = [];

        // {feature, bbox} pairs, same idiom as owlEventTerritory: a bounding-box
        // rejection ahead of every booleanPointInPolygon against these polygons,
        // which are whole oblasts of 12k-47k vertices.
        const selectedShapes = [];

        this.selectedPolygons.forEach(polygon => {
            const geoJSON = polygon.toGeoJSON();
            selectedGeoJSONs.push(geoJSON);
            selectedShapes.push({ feature: geoJSON, bbox: turf.bbox(geoJSON) });

            // Calculate area using turf.js
            const area = turf.area(geoJSON) / 1000000; // Convert to km²
            totalSelectedArea += area;
        });

        /** True once the point falls in any selected polygon — never twice, so a
         *  settlement under two overlapping selections counts once. */
        const inSelection = (point, coords) => selectedShapes.some(({ feature, bbox }) =>
            coords[0] >= bbox[0] && coords[0] <= bbox[2] &&
            coords[1] >= bbox[1] && coords[1] <= bbox[3] &&
            turf.booleanPointInPolygon(point, feature));

        // Whichever control overlay is active owns every territorial figure below
        const source = this.getActiveControlSource();

        // With Difference on, "Pop (selected)" reports the people on the ground that
        // changed hands inside the selection rather than everyone living in it. Same
        // gains geometry `highlighted-in-selection` measures, bbox-indexed like the
        // selection above so the settlement sweep stays a bbox test per point.
        const diffShapes = (this.isChecked('diff-highlight') && this.currentDiffResult)
            ? this.currentDiffResult.polygons
                .filter(polygon => polygon.type === 'difference' && polygon.geojson)
                .map(polygon => ({ feature: polygon.geojson, bbox: turf.bbox(polygon.geojson) }))
            : null;
        const inDiff = (point, coords) => diffShapes.some(({ feature, bbox }) =>
            coords[0] >= bbox[0] && coords[0] <= bbox[2] &&
            coords[1] >= bbox[1] && coords[1] <= bbox[3] &&
            turf.booleanPointInPolygon(point, feature));
        let diffPopulation = 0;

        // Calculate population in selected areas
        if (this.settlementsData && this.settlementsData.features) {
            const excludeOccupied = this.isChecked('exclude-occupied');

            this.settlementsData.features.forEach(settlement => {
                try {
                    const coords = settlement.geometry.coordinates;
                    const point = turf.point(coords);
                    if (inSelection(point, coords)) {
                        const population = parseInt(settlement.properties.population) || 0;

                        // Check if settlement is in occupied territory
                        const isOccupied = this.isPointOccupied(point, source);

                        // Add to total population only if not excluding occupied territories, or if not occupied
                        if (!excludeOccupied || !isOccupied) {
                            totalSelectedPopulation += population;
                        }

                        // Ground inside the diff is captured by definition, so this
                        // ignores exclude-occupied — applying it would always zero.
                        if (diffShapes && inDiff(point, coords)) {
                            diffPopulation += population;
                        }
                    }
                } catch (error) {
                    console.warn('Error processing settlement:', error);
                }
            });
        }

        // Get current territory data if diff-area is enabled
        let capturedArea = 0;
        let grayedArea = 0;
        let highlightedArea = 0;
        let frontlineLength = 0;
        // Only DeepState separates the grey zone from captured ground; for every
        // other source a "0" there would read as a measured value.
        const hasGreyZone = source?.key === 'deep';

        if (source?.key === 'deep') {
            const deepUtils = new DeepUtils(this.deepLayer);

            // Get current end date polygons
            let endDatePolygons;
            try {
                endDatePolygons = await deepUtils.addDeepMap(this.endDate);
            } catch (error) {
                ids.forEach(id => this.setText(id, '—'));
                TerritoryStatus.set(this, 'selection', `Selected-area territory unavailable: ${error.message}`);
                return;
            }

            // Calculate intersection with selected polygons
            selectedGeoJSONs.forEach(selectedPolygon => {
                endDatePolygons.polygons.forEach(territoryPolygon => {
                    try {
                        const territoryGeoJSON = TerritoryAnalysis.feature(territoryPolygon);

                        const intersection = turf.intersect(selectedPolygon, territoryGeoJSON);
                        if (intersection) {
                            const intersectionArea = turf.area(intersection) / 1000000; // Convert to km²

                            // Check territory type by color
                            const stroke = territoryPolygon.properties.stroke;
                            const fill = territoryPolygon.properties.fill;

                            if (stroke === "#a52714" || fill === "#a52714") {
                                capturedArea += intersectionArea;
                            } else if (stroke === "#bcaaa4" || fill === "#bcaaa4") {
                                grayedArea += intersectionArea;
                            } else if (stroke === "#ff5252" || fill === "#ff5252") {
                                capturedArea += intersectionArea; // Controlled areas also count as captured
                            } else if (stroke === "#880e4f" || fill === "#880e4f") {
                                capturedArea += intersectionArea; // 2014 Occupied territories also count as captured
                            }
                        }
                    } catch (error) {
                        console.warn('Error calculating intersection:', error);
                    }
                });
            });

            // Calculate frontline length by converting captured polygons to lines
            selectedShapes.forEach(({ feature: selectedPolygon, bbox: selectionBbox }) => {
                endDatePolygons.polygons.forEach(territoryPolygon => {
                    try {
                        // Calculate frontline for all occupied territories
                        const stroke = territoryPolygon.properties.stroke;
                        const fill = territoryPolygon.properties.fill;
                        if (stroke === "#a52714" || stroke === "#bcaaa4" || stroke === "#ff5252" || stroke === "#880e4f" ||
                            fill === "#a52714" || fill === "#bcaaa4" || fill === "#ff5252" || fill === "#880e4f") {
                            // Convert captured polygon to line (polygon boundary)
                            const polygonLine = turf.polygonToLine(TerritoryAnalysis.feature(territoryPolygon));

                            // Find line segments that intersect with the selected box
                            const lineSegments = this.getLineSegmentsInBox(polygonLine, selectedPolygon, selectionBbox);

                            // Measure the total length of line segments within the box
                            lineSegments.forEach(segment => {
                                const segmentLength = turf.length(segment, { units: 'kilometers' });
                                frontlineLength += segmentLength;
                            });
                        }
                    } catch (error) {
                        console.warn('Error calculating frontline length:', error);
                    }
                });
            });

            // Also calculate territory from highlighted areas if highlight is enabled
            if (this.isChecked('diff-highlight') && this.currentDiffResult) {
                // Use the stored diffResult which contains the highlighted difference polygons
                selectedGeoJSONs.forEach(selectedPolygon => {
                    this.currentDiffResult.polygons.forEach(diffPolygon => {
                        try {
                            // Check if this is a difference polygon (highlighted in red)
                            if (diffPolygon.type === 'difference' && diffPolygon.geojson) {
                                const intersection = turf.intersect(selectedPolygon, diffPolygon.geojson);
                                if (intersection) {
                                    const intersectionArea = turf.area(intersection) / 1000000; // Convert to km²
                                    highlightedArea += intersectionArea;
                                    console.log('Found highlighted difference area intersection:', intersectionArea, 'km²');
                                }
                            }
                        } catch (error) {
                            console.warn('Error calculating intersection with highlighted difference area:', error);
                        }
                    });
                });
            }
        } else if (source) {
            // Every non-DeepState source is a single merged RU-held union, so
            // captured area is a plain intersection and there is no grey zone.
            const merged = this[source.merged];
            let controlRings = [];
            try {
                controlRings = GeometryUtils.toTurfPolygons(merged.geometry || merged)
                    .flatMap(polygon => polygon.geometry.coordinates);
            } catch (error) {
                console.warn(`Error reading ${source.label} control rings:`, error);
            }

            const gainsGeom = this.isChecked('diff-highlight')
                ? await this.getControlSourceGains(source)
                : null;

            selectedShapes.forEach(({ feature: selectedPolygon, bbox: selectionBbox }) => {
                try {
                    const intersection = turf.intersect(selectedPolygon, merged);
                    if (intersection) capturedArea += turf.area(intersection) / 1000000;
                } catch (error) {
                    console.warn(`Error intersecting selection with ${source.label}:`, error);
                }

                // Ring by ring — getLineSegmentsInBox reads geometry.coordinates
                // as a flat coordinate list, so a MultiLineString would break it.
                controlRings.forEach(ring => {
                    try {
                        const segments = this.getLineSegmentsInBox(turf.lineString(ring), selectedPolygon, selectionBbox);
                        segments.forEach(segment => {
                            frontlineLength += turf.length(segment, { units: 'kilometers' });
                        });
                    } catch (error) {
                        console.warn(`Error calculating ${source.label} frontline length:`, error);
                    }
                });

                if (!gainsGeom) return;
                try {
                    const intersection = turf.intersect(selectedPolygon, gainsGeom);
                    if (intersection) highlightedArea += turf.area(intersection) / 1000000;
                } catch (error) {
                    console.warn(`Error intersecting selection with ${source.label} gains:`, error);
                }
            });
        }

        // Yield again before the heaviest part of the calculation (app.js:1532) to keep loaders spinning smoothly
        await new Promise(resolve => setTimeout(resolve, 50));

        // Calculate population in captured territories and shadow zones
        if (this.settlementsData && this.settlementsData.features && source) {
            let settlementsInSelection = 0;
            let settlementsInOccupiedTerritory = 0;

            // If no regions selected, calculate for all settlements (for debugging)
            const polygonsToCheck = selectedGeoJSONs.length > 0 ? selectedGeoJSONs : null;

            if (polygonsToCheck) {
                const checkShadow = this.isChecked('shadow-ua');
                this.settlementsData.features.forEach(settlement => {
                    try {
                        const coords = settlement.geometry.coordinates;
                        const point = turf.point(coords);
                        if (inSelection(point, coords)) {
                            settlementsInSelection++;
                            const population = parseInt(settlement.properties.population) || 0;

                            // Check if in occupied territory (any colored territory)
                            if (this.isPointOccupied(point, source)) {
                                settlementsInOccupiedTerritory++;
                                capturedPopulation += population;
                            }

                            // Check if in shadow zone (only if shadow-ua is enabled)
                            if (checkShadow && this.isInShadowZone(point)) {
                                shadowZonePopulation += population;
                            }
                        }
                    } catch (error) {
                        console.warn('Error processing settlement for captured/shadow zones:', error);
                    }
                });
            } else {
                console.log('No regions selected, skipping captured population calculation');
            }

            console.log(`Population calculation: ${settlementsInSelection} settlements in selection, ${settlementsInOccupiedTerritory} in occupied territory, total captured population: ${capturedPopulation}`);
        } else {
            console.log('Population calculation skipped:', {
                settlementsData: !!this.settlementsData,
                features: this.settlementsData?.features?.length || 0,
                controlSource: source?.label || 'none'
            });
        }

        // Update UI
        this.setText('selected-area', totalSelectedArea.toFixed(2));
        this.setText('selected-population',
            (diffShapes ? diffPopulation : totalSelectedPopulation).toLocaleString());
        this.setText('selected-population-label', diffShapes ? 'Pop (diff)' : 'Pop (selected)');
        this.setText('captured-in-selection', capturedArea.toFixed(2));
        this.setText('captured-population', capturedPopulation.toLocaleString());
        this.setText('highlighted-in-selection', highlightedArea.toFixed(2));
        this.setText('grayed-in-selection', hasGreyZone ? grayedArea.toFixed(2) : '—');
        this.setText('frontline-length', frontlineLength.toFixed(2));
        this.setText('shadow-population', shadowZonePopulation.toLocaleString());
        this.setStatusBarSource(source?.label || null);

        // Automatically calculate Unoccupied stats based on area/population differences
        const totalUnoccupiedArea = Math.max(0, totalSelectedArea - capturedArea);
        const totalUnoccupiedPopulation = Math.max(0, totalSelectedPopulation - capturedPopulation);
        this.setText('unoccupied-area', totalUnoccupiedArea.toFixed(2));
        this.setText('unoccupied-population', totalUnoccupiedPopulation.toLocaleString());

        // Calculate total capture percentage including both captured and highlighted areas
        const totalCapturedArea = capturedArea + highlightedArea;
        const capturePercentage = totalSelectedArea > 0 ? (totalCapturedArea / totalSelectedArea * 100) : 0;
        this.setText('capture-percentage', capturePercentage.toFixed(1));

        // Analyze units in selected area if enabled
        if (this.analyzeUnitsEnabled) {
            this.analyzeUnitsInSelectedArea();
        }
    }

    /**
     * Calculate number of settlements in diff area (newly captured territory)
     */
    calculateSettlementsInDiffArea(startDatePolygons, endDatePolygons) {
        if (!this.settlementsData || !this.settlementsData.features) {
            console.log('No settlements data available');
            this.setText('settlements-in-diff', '0');
            return;
        }

        let settlementsCount = 0;

        try {
            // Get polygons that represent newly captured territory (in endDate but not in startDate)
            const deepMap = new DeepUtils(this.deepLayer);

            // Normalize polygons from both dates
            const startPolygons = deepMap.normalizePolygon(startDatePolygons.polygons);
            const endPolygons = deepMap.normalizePolygon(endDatePolygons.polygons);

            // Create union of start date territories
            const startUnion = startPolygons.length > 0 ? deepMap.unionList(startPolygons) : null;

            // Create union of end date territories
            const endUnion = endPolygons.length > 0 ? deepMap.unionList(endPolygons) : null;

            if (!endUnion) {
                console.log('No end date territories to analyze');
                this.setText('settlements-in-diff', '0');
                return;
            }

            // Calculate difference: territories in endDate but not in startDate
            let diffArea = endUnion;
            if (startUnion) {
                diffArea = turf.difference(endUnion, startUnion);
            }

            if (!diffArea) {
                console.log('No territorial difference between dates');
                this.setText('settlements-in-diff', '0');
                return;
            }

            // Count settlements in diff area
            this.settlementsData.features.forEach(settlement => {
                try {
                    const point = turf.point(settlement.geometry.coordinates);
                    if (turf.booleanPointInPolygon(point, diffArea)) {
                        settlementsCount++;
                    }
                } catch (error) {
                    // Silently skip settlements with invalid geometry
                }
            });

            console.log(`Settlements in diff area: ${settlementsCount}`);
            this.setText('settlements-in-diff', settlementsCount.toString());

        } catch (error) {
            console.error('Error calculating settlements in diff area:', error);
            this.setText('settlements-in-diff', 'Error');
        }
    }

    /**
     * The overlay the selection statistics speak for: DeepState whenever it is
     * actually drawn, otherwise the first enabled overlay that has a merged
     * control polygon. Returns null when no control source is on.
     */
    getActiveControlSource() {
        for (const source of AttackMapDashboard.CONTROL_SOURCES) {
            if (source.key === 'deep') {
                if (this.isChecked('diff-area') && this.deepLayer?.toGeoJSON().features.length > 0) {
                    return source;
                }
                continue;
            }
            // Extracted zones have no checkbox — the merged polygon is the switch.
            if (source.toggle && !this.isChecked(source.toggle)) continue;
            if (this[source.merged]) return source;
        }
        return null;
    }

    /**
     * RU gains geometry for a non-DeepState source over the current date range,
     * or null when the source has no dated history (custom KML, extracted zones).
     * Both backing calls are network-bound, so results are memoised per date pair.
     */
    async getControlSourceGains(source) {
        const start = this.startDate;
        const end = this.endDate;
        if (!start || !end) return null;

        const key = `${source.key}:${start.toLocaleDateString('en-CA')}:${end.toLocaleDateString('en-CA')}`;
        if (!this._controlGainsCache) this._controlGainsCache = new Map();
        if (this._controlGainsCache.has(key)) return this._controlGainsCache.get(key);

        let gainsGeom = null;
        try {
            if (source.key === 'ria') {
                gainsGeom = (await this.layers.getRiaDiffAreaKm2(start, end)).gainsGeom;
            } else if (source.key === 'suriyak') {
                gainsGeom = (await this.layers.getManifestDiffAreaKm2('suriyak', start, end)).gainsGeom;
            }
        } catch (error) {
            console.warn(`Error loading ${source.label} gains geometry:`, error);
        }

        this._controlGainsCache.set(key, gainsGeom);
        return gainsGeom;
    }

    /**
     * Point-in-control-territory for the given source. DeepState keeps its own
     * per-feature path; every other source is a single merged union.
     */
    isPointOccupied(point, source) {
        if (!source) return false;
        if (source.key === 'deep') return this.isInOccupiedTerritory(point);
        const merged = this[source.merged];
        if (!merged) return false;
        try {
            return turf.booleanPointInPolygon(point, merged);
        } catch (error) {
            return false;
        }
    }

    /**
     * Check if a point is in occupied territory
     */
    isInOccupiedTerritory(point) {
        const index = this.getOccupiedIndex();
        if (!index.length) {
            return false;
        }

        try {
            const [lng, lat] = point.geometry.coordinates;
            return index.some(({ feature, bbox }) =>
                lng >= bbox[0] && lng <= bbox[2] && lat >= bbox[1] && lat <= bbox[3] &&
                turf.booleanPointInPolygon(point, feature));
        } catch (error) {
            console.warn('Error checking occupied territory:', error);
            return false;
        }
    }

    /**
     * The deep layer's features as {feature, bbox} pairs. Serialising the layer is
     * far too expensive to repeat per point — the settlement sweeps call this tens
     * of thousands of times — so it is built once and reused.
     *
     * The stamp is the layer count plus the first layer's id. Leaflet hands out ids
     * in creation order and a re-render always builds new layers, so the same stamp
     * cannot outlive its geometry — which a bare count could, since a re-render
     * usually yields the same number of features.
     */
    getOccupiedIndex() {
        let layers = [];
        try {
            layers = this.deepLayer.getLayers();
        } catch (error) {
            console.warn('Error reading deep layer:', error);
            return [];
        }
        const stamp = `${layers.length}:${layers[0]?._leaflet_id ?? 0}`;
        if (this._occupiedIndex && this._occupiedIndex.stamp === stamp) {
            return this._occupiedIndex.entries;
        }

        let features = [];
        try {
            features = this.deepLayer.toGeoJSON().features;
        } catch (error) {
            console.warn('Error reading deep layer:', error);
        }

        // Debug: Log available features on first build
        if (features.length && !this._debugLoggedFeatures) {
            console.log(`Deep layer has ${features.length} features`);
            const featureColors = features.map(f => ({
                stroke: f.properties?.stroke,
                fill: f.properties?.fill,
                color: f.properties?.color
            })).filter(c => c.stroke || c.fill || c.color);
            console.log('Available feature colors:', featureColors.slice(0, 5));
            this._debugLoggedFeatures = true;
        }

        this._occupiedIndex = {
            stamp,
            entries: features.map(feature => ({ feature, bbox: turf.bbox(feature) }))
        };
        return this._occupiedIndex.entries;
    }

    /**
     * Check if a point is in captured territory (red zones from deep map)
     */
    isInCapturedTerritory(point) {
        if (!this.deepLayer.toGeoJSON().features.length) {
            return false;
        }

        try {
            const deepFeatures = this.deepLayer.toGeoJSON().features;
            return deepFeatures.some(feature => {
                // Check if feature is a captured territory (red color)
                if (feature.properties && (feature.properties.stroke === "#a52714" || feature.properties.fill === "#a52714")) {
                    return turf.booleanPointInPolygon(point, feature);
                }
                return false;
            });
        } catch (error) {
            console.warn('Error checking captured territory:', error);
            return false;
        }
    }

    /**
     * Check if a point is in shadow zone
     */
    isInShadowZone(point) {
        if (!this.isChecked('shadow-ua') || !this.deepLayer.toGeoJSON().features.length) {
            return false;
        }

        try {
            const deepFeatures = this.deepLayer.toGeoJSON().features;
            return deepFeatures.some(feature => {
                // Check if feature is a shadow zone (typically rendered with special properties)
                if (feature.properties &&
                    (feature.properties.type === 'shadow' ||
                        feature.properties.className === 'shadow' ||
                        (feature.properties.stroke && feature.properties.stroke.includes('shadow')))) {
                    return turf.booleanPointInPolygon(point, feature);
                }
                return false;
            });
        } catch (error) {
            console.warn('Error checking shadow zone:', error);
            return false;
        }
    }

    /**
     * Calculate unoccupied territory and population for a region
     */
    calculateUnoccupiedStats(regionPolygon) {
        let unoccupiedArea = 0;
        let unoccupiedPopulation = 0;

        try {
            const regionGeoJSON = regionPolygon.toGeoJSON();
            const regionArea = turf.area(regionGeoJSON) / 1000000; // Convert to km²

            // Calculate occupied area within the region (all colored territories)
            let occupiedArea = 0;
            if (this.isChecked('diff-area') && this.deepLayer.toGeoJSON().features.length) {
                const deepFeatures = this.deepLayer.toGeoJSON().features;
                deepFeatures.forEach(feature => {
                    try {
                        // Consider all colored territories as occupied
                        if (feature.properties &&
                            (feature.properties.stroke || feature.properties.fill)) {
                            const stroke = feature.properties.stroke;
                            const fill = feature.properties.fill;

                            // Check for any occupation territory colors
                            if (stroke === "#a52714" || stroke === "#bcaaa4" || stroke === "#ff5252" || stroke === "#880e4f" ||
                                fill === "#a52714" || fill === "#bcaaa4" || fill === "#ff5252" || fill === "#880e4f") {
                                const intersection = turf.intersect(regionGeoJSON, feature);
                                if (intersection) {
                                    occupiedArea += turf.area(intersection) / 1000000;
                                }
                            }
                        }
                    } catch (error) {
                        console.warn('Error calculating occupied area intersection:', error);
                    }
                });
            }

            unoccupiedArea = regionArea - occupiedArea;

            // Calculate population in unoccupied areas
            if (this.settlementsData && this.settlementsData.features) {
                this.settlementsData.features.forEach(settlement => {
                    try {
                        const point = turf.point(settlement.geometry.coordinates);
                        if (turf.booleanPointInPolygon(point, regionGeoJSON) &&
                            !this.isInOccupiedTerritory(point)) {
                            const population = parseInt(settlement.properties.population) || 0;
                            unoccupiedPopulation += population;
                        }
                    } catch (error) {
                        console.warn('Error calculating unoccupied population:', error);
                    }
                });
            }

        } catch (error) {
            console.error('Error calculating unoccupied stats:', error);
        }

        return {
            area: unoccupiedArea,
            population: unoccupiedPopulation
        };
    }

    /**
     * Optimize polygon rendering by unioning territories with the same color
     */
    optimizePolygonsByColor(polygonData) {
        if (!polygonData || !polygonData.polygons) {
            return polygonData;
        }

        try {
            // Group polygons by their stroke/fill color
            const colorGroups = {};

            polygonData.polygons.forEach(polygon => {
                let colorKey = 'default';

                // Determine color key from polygon properties
                if (polygon.properties) {
                    colorKey = polygon.properties.stroke || polygon.properties.fill || 'default';
                } else if (polygon.style) {
                    colorKey = polygon.style.color || polygon.style.fillColor || 'default';
                }

                if (!colorGroups[colorKey]) {
                    colorGroups[colorKey] = {
                        polygons: [],
                        style: polygon.style || this.getDefaultStyleForColor(colorKey),
                        properties: polygon.properties || {}
                    };
                }

                colorGroups[colorKey].polygons.push(polygon);
            });

            // Union polygons within each color group
            const optimizedPolygons = [];

            Object.entries(colorGroups).forEach(([colorKey, group]) => {
                if (group.polygons.length === 1) {
                    // No need to union single polygons
                    optimizedPolygons.push(group.polygons[0]);
                } else if (group.polygons.length > 1) {
                    // Convert polygons to GeoJSON for unioning
                    const geojsons = group.polygons.map(polygon => {
                        if (polygon.geojson) {
                            return polygon.geojson;
                        } else if (polygon.coordinates) {
                            return {
                                type: "Feature",
                                geometry: {
                                    type: "Polygon",
                                    coordinates: [polygon.coordinates.map(coord => [coord[1], coord[0]])]
                                },
                                properties: polygon.properties || {}
                            };
                        }
                        return null;
                    }).filter(Boolean);

                    if (geojsons.length > 0) {
                        try {
                            // Use DeepUtils unionList function
                            const deepUtils = new DeepUtils(this.deepLayer);
                            const unionedGeojson = deepUtils.unionList(geojsons);

                            if (unionedGeojson) {
                                const sliceFlag = group.polygons.find(p => p.showArea);
                                optimizedPolygons.push({
                                    geojson: unionedGeojson,
                                    style: group.style,
                                    properties: {
                                        ...group.properties,
                                        stroke: colorKey !== 'default' ? colorKey : group.properties.stroke,
                                        fill: colorKey !== 'default' ? colorKey : group.properties.fill,
                                        optimized: true,
                                        originalCount: group.polygons.length
                                    },
                                    type: `unioned-${colorKey}`,
                                    showArea: !!sliceFlag,
                                    isLoss: sliceFlag?.isLoss,
                                    sliceLabel: sliceFlag?.sliceLabel
                                });
                                console.log(`Unioned ${group.polygons.length} polygons of color ${colorKey}`);
                            } else {
                                console.warn(`Failed to union ${group.polygons.length} polygons of color ${colorKey}`);
                                // Fall back to original polygons if union fails
                                optimizedPolygons.push(...group.polygons);
                            }
                        } catch (unionError) {
                            console.warn(`Error unioning polygons of color ${colorKey}:`, unionError);
                            // Fall back to original polygons if union fails
                            optimizedPolygons.push(...group.polygons);
                        }
                    }
                }
            });

            // Log optimization results
            const originalCount = polygonData.polygons.length;
            const optimizedCount = optimizedPolygons.length;
            if (originalCount !== optimizedCount) {
                console.log(`Polygon optimization: ${originalCount} → ${optimizedCount} polygons (${Math.round((originalCount - optimizedCount) / originalCount * 100)}% reduction)`);
            }

            // Return optimized polygon data
            return {
                ...polygonData,
                polygons: optimizedPolygons
            };

        } catch (error) {
            console.warn('Error optimizing polygons by color:', error);
            return polygonData; // Return original data if optimization fails
        }
    }

    /**
     * Get default style for a color key
     */
    getDefaultStyleForColor(colorKey) {
        const colorStyles = {
            '#a52714': {
                color: "#a52714",
                fillColor: "#a52714",
                fillOpacity: 0.2,
                weight: 1
            },
            '#bcaaa4': {
                color: "#bcaaa4",
                fillColor: "#bcaaa4",
                fillOpacity: 0.2,
                weight: 1
            },
            '#ff5252': {
                color: "#ff5252",
                fillColor: "#ff5252",
                fillOpacity: 0.2,
                weight: 1
            },
            '#880e4f': {
                color: "#880e4f",
                fillColor: "#880e4f",
                fillOpacity: 0.2,
                weight: 1
            },
            'default': {
                color: "#3388ff",
                fillColor: "#3388ff",
                fillOpacity: 0.2,
                weight: 1
            }
        };

        return colorStyles[colorKey] || colorStyles['default'];
    }

    /**
     * Calculate unoccupied statistics for all selected regions
     */


    /**
     * Calculate the perimeter of a polygon in kilometers
     */
    calculatePolygonPerimeter(polygon) {
        try {
            // Use turf.js to calculate the perimeter/length of the polygon
            const length = turf.length(polygon, { units: 'kilometers' });
            return length;
        } catch (error) {
            console.warn('Error calculating polygon perimeter:', error);
            return 0;
        }
    }

    /**
     * Get line segments that fall within the selected box/polygon
     */
    getLineSegmentsInBox(line, selectedPolygon, selectionBbox = null) {
        const segments = [];

        try {
            // Turf polygonToLine returns MultiLineString for holes and a
            // FeatureCollection for MultiPolygon. Flatten without joining rings.
            if (line.type === 'FeatureCollection' || line.geometry?.type === 'MultiLineString') {
                return turf.flatten(line).features.flatMap(part => this.getLineSegmentsInBox(part, selectedPolygon, selectionBbox));
            }
            const coordinates = line.geometry.coordinates;
            // A segment outside the selection's bounding box cannot touch the
            // selection, and rejecting it here is the whole cost of this loop:
            // getLinePolygonIntersection falls through to turf.lineIntersect, which
            // rebuilds a spatial index over the entire selection polygon per call.
            const bbox = selectionBbox || turf.bbox(selectedPolygon);

            for (let i = 0; i < coordinates.length - 1; i++) {
                const segmentStart = coordinates[i];
                const segmentEnd = coordinates[i + 1];

                if (Math.max(segmentStart[0], segmentEnd[0]) < bbox[0] ||
                    Math.min(segmentStart[0], segmentEnd[0]) > bbox[2] ||
                    Math.max(segmentStart[1], segmentEnd[1]) < bbox[1] ||
                    Math.min(segmentStart[1], segmentEnd[1]) > bbox[3]) {
                    continue;
                }

                // Create a line segment
                const segment = turf.lineString([segmentStart, segmentEnd]);

                // Check if segment intersects with the selected polygon
                const intersection = this.getLinePolygonIntersection(segment, selectedPolygon);

                if (intersection && intersection.length > 0) {
                    // Add intersected segments
                    intersection.forEach(intersectedSegment => {
                        segments.push(intersectedSegment);
                    });
                }
            }

        } catch (error) {
            console.warn('Error processing line segments:', error);
        }

        return segments;
    }

    /**
     * Get intersection between a line segment and a polygon
     */
    getLinePolygonIntersection(lineSegment, polygon) {
        try {
            // Simplified approach: check if line endpoints are within polygon
            const startPoint = turf.point(lineSegment.geometry.coordinates[0]);
            const endPoint = turf.point(lineSegment.geometry.coordinates[1]);

            const startInside = turf.booleanPointInPolygon(startPoint, polygon);
            const endInside = turf.booleanPointInPolygon(endPoint, polygon);

            if (startInside && endInside) {
                // Entire line segment is within polygon
                return [lineSegment];
            } else if (startInside || endInside) {
                // Partial intersection - use simplified clipping
                try {
                    const intersection = turf.lineIntersect(lineSegment, polygon);
                    if (intersection.features.length > 0) {
                        const intersectionCoord = intersection.features[0].geometry.coordinates;

                        if (startInside && !endInside) {
                            // Line starts inside, ends outside
                            const clippedSegment = turf.lineString([lineSegment.geometry.coordinates[0], intersectionCoord]);
                            return [clippedSegment];
                        } else if (!startInside && endInside) {
                            // Line starts outside, ends inside
                            const clippedSegment = turf.lineString([intersectionCoord, lineSegment.geometry.coordinates[1]]);
                            return [clippedSegment];
                        }
                    }

                    // Fallback: if intersection detection fails but we know one point is inside,
                    // just return a portion of the line
                    if (startInside) {
                        return [lineSegment]; // Return full segment as approximation
                    }
                } catch (intersectionError) {
                    console.warn('Line intersection calculation failed, using fallback');
                    // Fallback: return the segment if at least one endpoint is inside
                    if (startInside || endInside) {
                        return [lineSegment];
                    }
                }
            } else {
                // Check if line passes through polygon
                try {
                    const intersection = turf.lineIntersect(lineSegment, polygon);
                    if (intersection.features.length >= 2) {
                        // Line passes through - return approximate segment
                        return [lineSegment];
                    }
                } catch (intersectionError) {
                    // Ignore intersection errors for lines that don't touch polygon
                }
            }

            return [];

        } catch (error) {
            console.warn('Error calculating line-polygon intersection:', error);
            return [];
        }
    }

    /**
     * Get unit hierarchy level (higher number = larger unit)
     */
    getUnitLevel(unitName) {
        const unitHierarchy = {
            'Squad': 1,
            'Platoon': 2,
            'Company': 3,
            'Detachment': 4,
            'Battalion': 5,
            'Regiment': 6,
            'Brigade': 7,
            'Corps': 8
        };

        for (const [type, level] of Object.entries(unitHierarchy)) {
            if (unitName.match(new RegExp(`\\b${type}\\b`, 'i'))) {
                return level;
            }
        }

        // Default level for unknown units
        return 3;
    }

    /**
     * Analyze military units within selected polygons
     */
    analyzeUnitsInSelectedArea() {
        if (!this.positionsData || !this.positionsData.features || this.selectedPolygons.length === 0) {
            this.setText('units-count', '0');
            this.setHTML('units-list', '<p style="color: #666; font-style: italic;">No positions data or selected area</p>');
            return;
        }

        const unitsInArea = [];
        const selectedGeoJSONs = this.selectedPolygons.map(polygon => polygon.toGeoJSON());

        this.positionsData.features.forEach(feature => {
            if (feature.geometry && feature.geometry.type === 'Point') {
                const point = turf.point(feature.geometry.coordinates);

                // Check if point is within any selected polygon
                const isInSelectedArea = selectedGeoJSONs.some(selectedPolygon => {
                    try {
                        return turf.booleanPointInPolygon(point, selectedPolygon);
                    } catch (error) {
                        console.warn('Error checking point in polygon:', error);
                        return false;
                    }
                });

                if (isInSelectedArea && feature.properties) {
                    // Extract unit name (try different possible property names)
                    const unitName = feature.properties.Name ||
                        feature.properties.name ||
                        feature.properties.unit ||
                        feature.properties.designation ||
                        feature.properties.title ||
                        'Unknown Unit';

                    unitsInArea.push({
                        name: unitName,
                        properties: feature.properties,
                        coordinates: feature.geometry.coordinates
                    });
                }
            }
        });

        // Calculate unit types and estimated personnel
        const typeSizeMap = {
            'Corps': 15000,
            'Brigade': 3000,
            'Regiment': 1500,
            'Battalion': 500,
            'Detachment': 300,
            'Company': 120,
            'Center': 1000,
            'Group': 100,
            'Squad': 30,
            'Platoon': 40,
        };

        // Group units by name first
        const unitCounts = {};
        unitsInArea.forEach(unit => {
            unitCounts[unit.name] = (unitCounts[unit.name] || 0) + 1;
        });

        // Filter out subordinate units if parent exists and exclude Corps
        const filteredUnits = {};
        const allUnitNames = Object.keys(unitCounts);

        for (const unitName of allUnitNames) {
            // Skip Corps units entirely
            if (unitName.match(/\bCorps\b/i)) {
                continue;
            }

            let isSubordinate = false;

            // Check if this unit is subordinate to any other unit in the list
            // Look for patterns like "Battalion of the Brigade" or "Battalion Brigade"
            if (!unitName.match(/\bSeparate\b/i)) { // Separate units can't belong to anyone
                for (const otherUnitName of allUnitNames) {
                    if (otherUnitName !== unitName) {
                        // Method 1: Extract parent unit name from "of the" patterns like:
                        // "74th Battalion of 102nd TDF Brigade" -> "102nd TDF Brigade"
                        const parentMatch = unitName.match(/of (.+?)$/i);
                        if (parentMatch) {
                            const parentName = parentMatch[1];
                            // Check if the exact parent unit exists in our list
                            if (allUnitNames.some(name => name === parentName)) {
                                isSubordinate = true;
                                console.log(`Found subordinate: "${unitName}" is part of "${parentName}"`);
                                break;
                            }
                        }

                        // Method 2: Check for patterns where subordinate contains parent unit identifiers
                        // Like "2nd Mechanized Battalion of Presidential Brigade" and "Presidential Brigade"
                        const words = otherUnitName.split(' ');
                        const significantWords = words.filter(word =>
                            word.length > 2 &&
                            !word.match(/^\d/) &&
                            !['of', 'the', 'Battalion', 'Brigade', 'Regiment', 'Company', 'Detachment', 'TDF'].includes(word)
                        );

                        // Only check if we have significant identifying words
                        if (significantWords.length > 0) {
                            // Check if this unit name contains all significant words from a potential parent
                            const unitContainsAllWords = significantWords.every(word =>
                                unitName.toLowerCase().includes(word.toLowerCase())
                            );

                            // Additional check: make sure the current unit is actually smaller than the other
                            const currentUnitLevel = this.getUnitLevel(unitName);
                            const otherUnitLevel = this.getUnitLevel(otherUnitName);

                            if (unitContainsAllWords &&
                                unitName !== otherUnitName &&
                                currentUnitLevel < otherUnitLevel) {
                                isSubordinate = true;
                                console.log(`Found subordinate: "${unitName}" is part of "${otherUnitName}"`);
                                break;
                            }
                        }
                    }
                }
            }

            if (!isSubordinate) {
                filteredUnits[unitName] = unitCounts[unitName];
            }
        }

        let totalEstimatedPersonnel = 0;
        const unitTypeBreakdown = {};

        // Calculate personnel for filtered units only
        Object.keys(filteredUnits).forEach(unitName => {
            // Extract unit type from name
            const typeMatch = unitName.match(/\b(Brigade|Regiment|Battalion|Detachment|Company|Center|Group|Squad|Platoon)\b/i);
            if (typeMatch) {
                const unitType = typeMatch[1];
                const unitSize = typeSizeMap[unitType] || 100;
                totalEstimatedPersonnel += unitSize;

                unitTypeBreakdown[unitType] = (unitTypeBreakdown[unitType] || 0) + 1;
            } else {
                // If no type match, assume it's a smaller unit
                totalEstimatedPersonnel += 100;
                unitTypeBreakdown['Other'] = (unitTypeBreakdown['Other'] || 0) + 1;
            }
        });

        // Update UI
        this.setText('units-count', unitsInArea.length);
        const unitsList = this.getEl('units-list');
        if (!unitsList) {
            return;
        }
        if (unitsInArea.length === 0) {
            unitsList.innerHTML = '<p style="color: #666; font-style: italic;">No military units found in selected area</p>';
        } else {
            // Create summary section
            const typeBreakdownHTML = Object.entries(unitTypeBreakdown)
                .sort((a, b) => b[1] - a[1])
                .map(([type, count]) => `<span style="margin-right: 10px; font-size: 12px; background: #f0f0f0; padding: 2px 6px; border-radius: 3px;">${type}: ${count}</span>`)
                .join('');

            const summaryHTML = `
                <div style="margin-bottom: 15px; padding: 10px; background: #f9f9f9; border-radius: 5px;">
                    <div style="font-weight: bold; margin-bottom: 5px;">Estimated Personnel: ${totalEstimatedPersonnel.toLocaleString()}</div>
                    <div style="margin-bottom: 5px;">Unit Types:</div>
                    <div>${typeBreakdownHTML}</div>
                </div>
            `;

            // Create detailed units list (filtered units only)
            const unitsHTML = Object.entries(filteredUnits)
                .sort((a, b) => b[1] - a[1]) // Sort by count descending
                .map(([name, count]) => {
                    const countText = count > 1 ? ` (${count})` : '';

                    // Extract type and estimated size for this unit
                    const typeMatch = name.match(/\b(Brigade|Regiment|Battalion|Detachment|Company|Center|Group|Squad|Platoon)\b/i);
                    const unitType = typeMatch ? typeMatch[1] : 'Other';
                    const estimatedSize = typeSizeMap[unitType] || 100;

                    return `<div style="padding: 3px 0; border-bottom: 1px solid #eee;">
                              <strong>${name}</strong>${countText}
                              <span style="float: right; font-size: 11px; color: #666;">~${estimatedSize.toLocaleString()}</span>
                            </div>`;
                })
                .join('');

            // Show filtered count info
            let filteredInfo = '';
            const totalUnits = Object.keys(unitCounts).length;
            const filteredCount = Object.keys(filteredUnits).length;
            if (totalUnits !== filteredCount) {
                filteredInfo = `<div style="font-size: 11px; color: #666; margin-bottom: 10px;">
                    Showing ${filteredCount} independent units (${totalUnits - filteredCount} subordinate units excluded)
                </div>`;
            }

            unitsList.innerHTML = summaryHTML + filteredInfo + unitsHTML;
        }
    }

    /**
     * Handle source change event for checkboxes
     */
    async handleSourceChange() {
        return this.dataStore.handleSourceChange();
    }

    /**
     * Load data for a specific source
     */
    async loadSourceData(source) {
        return this.dataStore.loadSourceData(source);
    }

    /**
     * Combine data from selected sources
     */
    combineSourceData() {
        return this.dataStore.combineSourceData();
    }

    /**
     * Get marker color based on source
     */
    getMarkerColor(source) {
        switch (source) {
            case 'gsua': return 'blue';
            case 'mod': return 'red';
            case 'air': return 'orange';
            default: return 'grey';
        }
    }

    /**
     * Create colored marker icon
     */
    createColoredMarkerIcon(color, count = 1) {
        // Icons are immutable and safely shared between markers, so build each
        // (color, count) pair once instead of once per marker.
        if (!this._markerIconCache) this._markerIconCache = new Map();
        const cacheKey = `${color}:${count}`;
        const cached = this._markerIconCache.get(cacheKey);
        if (cached) return cached;

        const icon = this._buildColoredMarkerIcon(color, count);
        // Counts are unbounded; keep the cache from growing without limit.
        if (this._markerIconCache.size > 500) this._markerIconCache.clear();
        this._markerIconCache.set(cacheKey, icon);
        return icon;
    }

    _buildColoredMarkerIcon(color, count) {
        if (count === 1) {
            // Standard marker for single incident
            return new L.Icon({
                iconUrl: `images/markers/marker-icon-${color}.png`,
                shadowUrl: 'images/markers/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });
        } else {
            // Create a div icon with count badge for multiple incidents
            const colorMap = {
                'blue': '#3388ff',
                'red': '#d33c3c',
                'orange': '#ff8800',
                'violet': '#8e44ad',
                'grey': '#888888'
            };
            const bgColor = colorMap[color] || '#888888';

            return L.divIcon({
                className: 'custom-marker-icon',
                html: `
                    <div style="position: relative;">
                        <img src="images/markers/marker-icon-${color}.png"
                             style="width: 25px; height: 41px;" />
                        <div style="
                            position: absolute;
                            top: -8px;
                            right: -8px;
                            background: ${bgColor};
                            color: white;
                            border: 2px solid white;
                            border-radius: 50%;
                            width: 22px;
                            height: 22px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: 11px;
                            font-weight: bold;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                        ">${count}</div>
                    </div>
                `,
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34]
            });
        }
    }

    /**
     * Get attack color based on count
     */
    getAttackColor(count) {
        if (count >= 50) return 'red';
        if (count >= 20) return 'orange';
        if (count >= 10) return 'blue';
        if (count > 0) return 'green';
        return 'gray';
    }

    /**
     * Get attack intensity class
     */
    getAttackClass(count) {
        if (count >= 50) return 'high-attacks';
        if (count >= 20) return 'medium-attacks';
        return 'low-attacks';
    }

    /**
     * Add legend to map
     */
    addLegend() {
        const legend = L.control({ position: 'bottomright' });

        legend.onAdd = () => {
            const div = L.DomUtil.create('div', 'legend');
            div.id = 'attack-legend';
            div.innerHTML = `
                <div class="legend-title">Attack Intensity</div>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: #d9534f;"></div>
                    <span>High (50+)</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: #f0ad4e;"></div>
                    <span>Medium (20-49)</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: #5bc0de;"></div>
                    <span>Low-Medium (10-19)</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: #5cb85c;"></div>
                    <span>Low (1-9)</span>
                </div>
            `;
            this.attackLegendEl = div;
            this.updateAttackLegendVisibility();
            return div;
        };

        legend.addTo(this.map);
    }

    updateAttackLegendVisibility() {
        if (!this.attackLegendEl) {
            return;
        }
        this.attackLegendEl.style.display = this.isChecked('show-regions') ? '' : 'none';
    }

    formatDateYMD(date) {
        const d = new Date(date);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}${m}${day}`;
    }

    async refreshDitches() {
        if (!this.isChecked('feature-ditches')) return;
        if (!this.featureDitchesLayer || !this.featureDitchesStartLayer) return;

        const endDate = this.endDate;
        const startDate = this.startDate;
        if (!endDate) return;

        this.featureDitchesLayer.clearLayers();
        this.featureDitchesStartLayer.clearLayers();

        // Fetch and render endDate layer (red)
        try {
            const resp = await fetch(`${API_BASE_URL}/ditches.geojson?date=${this.formatDateYMD(endDate)}`);
            if (resp.ok) {
                const data = await resp.json();
                L.geoJSON(data, { style: () => ({ color: 'red', weight: 2 }) }).addTo(this.featureDitchesLayer);
            }
        } catch (e) {
            console.warn('Failed to load ditches (endDate):', e);
        }

        // If features-diff is enabled, also fetch startDate layer (blue) on top
        if (this.isChecked('features-diff') && startDate) {
            try {
                const resp = await fetch(`${API_BASE_URL}/ditches.geojson?date=${this.formatDateYMD(startDate)}`);
                if (resp.ok) {
                    const data = await resp.json();
                    L.geoJSON(data, { style: () => ({ color: '#4fc3f7', weight: 2 }) }).addTo(this.featureDitchesStartLayer);
                }
            } catch (e) {
                console.warn('Failed to load ditches (startDate):', e);
            }
        }
    }

    _eventsSetReloadBtn(state) {
        const btn = this.getEl('events-reload-btn');
        if (!btn) return;
        if (state === 'loading') {
            btn.style.display = '';
            btn.disabled = true;
            btn.style.borderColor = '#555';
            btn.style.color = '#888';
            btn.style.animation = 'btn-spin 1s linear infinite';
        } else if (state === 'stale') {
            btn.style.display = '';
            btn.disabled = false;
            btn.style.borderColor = '#f9a825';
            btn.style.color = '#f9a825';
            btn.style.animation = 'none';
        } else if (state === 'hidden') {
            btn.style.display = 'none';
            btn.style.animation = 'none';
        } else { // idle
            btn.style.display = '';
            btn.disabled = false;
            btn.style.borderColor = '#555';
            btn.style.color = '#ccc';
            btn.style.animation = 'none';
        }
    }

    async refreshEvents() {
        if (!this.isChecked('feature-events') || !this.eventsLayer) return;
        // The upstream feed is key-only; without one the control is hidden
        if (!localStorage.getItem('apiKey')) return;

        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        if (!start || !end) return;

        if (this.eventsLoading) {
            this.eventsStale = true;
            this._eventsSetReloadBtn('stale');
            return;
        }

        this.eventsLoading = true;
        this.eventsStale = false;
        this._eventsSetReloadBtn('loading');

        const apiKey = localStorage.getItem('apiKey');
        const keyParam = apiKey ? `&key=${encodeURIComponent(apiKey)}` : '';
        const url = `${API_BASE_URL}/events?startDate=${this.formatDateYMD(start)}&endDate=${this.formatDateYMD(end)}${keyParam}`;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const kmlText = await response.text();
            const kmlDoc = new DOMParser().parseFromString(kmlText, 'text/xml');
            const placemarks = Array.from(kmlDoc.getElementsByTagName('Placemark'));
            const styleRegex = /#msn_([\D_]+)\d*/;

            this.eventsData = placemarks.map(p => {
                const name = p.querySelector('name')?.textContent || '';
                const styleUrl = p.querySelector('styleUrl')?.textContent || '';
                const coords = p.querySelector('coordinates')?.textContent?.trim() || '';
                const [lon, lat] = coords.split(',').map(Number);
                const match = styleUrl.match(styleRegex);
                const category = match ? match[1] : styleUrl;
                return { name, styleUrl, category, lat, lon };
            }).filter(e => e.lat && e.lon);

            this.renderEventsFilterList();

            const attr = this.getEl('events-attribution');
            if (attr) attr.style.display = '';
        } catch (err) {
            console.error('Failed to load events:', err);
        } finally {
            this.eventsLoading = false;
            this._eventsSetReloadBtn(this.eventsStale ? 'stale' : 'idle');
        }
    }

    renderEventsFilterList() {
        const container = this.getEl('events-filter-list');
        if (!container) return;

        const counts = {};
        this.eventsData.forEach(e => {
            counts[e.category] = (counts[e.category] || 0) + 1;
        });

        container.innerHTML = '';
        container.style.display = Object.keys(counts).length ? '' : 'none';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.placeholder = 'Filter by name (comma-separated)';
        nameInput.value = this.eventsNameFilter;
        nameInput.style.cssText = 'width:100%; box-sizing:border-box; margin-bottom:6px; padding:3px 6px; font-size:12px;';
        nameInput.addEventListener('input', () => {
            this.eventsNameFilter = nameInput.value;
            this.renderEventsMarkers();
        });
        container.appendChild(nameInput);

        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid; grid-template-columns:repeat(3,1fr); gap:4px;';
        container.appendChild(grid);

        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        const days = (start && end)
            ? Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1)
            : 1;
        const threshold = days * 0.5;

        // Disable categories that fall below threshold so markers don't linger
        Object.entries(counts).forEach(([cat, count]) => {
            if (count < threshold) this.eventsFilterEnabled[cat] = false;
        });

        const getPrefix = cat => cat.startsWith('blue_') ? 'blue_' : cat.startsWith('red_') ? 'red_' : '';
        const prefixOrder = ['', 'blue_', 'red_'];

        const groups = {};
        Object.entries(counts)
            .filter(([, count]) => count >= threshold)
            .forEach(([cat, count]) => {
                const prefix = getPrefix(cat);
                if (!groups[prefix]) groups[prefix] = [];
                groups[prefix].push([cat, count]);
            });

        prefixOrder.forEach(prefix => {
            const entries = groups[prefix];
            if (!entries || entries.length === 0) return;

            entries.sort(([, a], [, b]) => b - a);

            if (prefix) {
                const header = document.createElement('div');
                header.textContent = prefix.replace('_', '');
                header.style.cssText = 'grid-column:1/-1; font-size:10px; color:#aaa; margin-top:4px; text-transform:uppercase; letter-spacing:1px;';
                grid.appendChild(header);
            }

            entries.forEach(([cat, count]) => {
                if (!(cat in this.eventsFilterEnabled)) {
                    this.eventsFilterEnabled[cat] = false;
                }
                const cell = document.createElement('div');
                cell.style.cssText = `display:flex; flex-direction:column; align-items:center; cursor:pointer; padding:3px; border-radius:4px; border:2px solid ${this.eventsFilterEnabled[cat] ? '#4fc3f7' : 'transparent'}; user-select:none;`;
                const img = document.createElement('img');
                img.src = `images/events/${cat}.png`;
                img.title = `${cat} (${count})`;
                img.style.cssText = 'width:32px; height:32px; object-fit:contain;';
                const badge = document.createElement('span');
                badge.textContent = count;
                badge.style.cssText = 'font-size:10px; margin-top:2px;';
                cell.appendChild(img);
                cell.appendChild(badge);
                cell.addEventListener('click', () => {
                    this.eventsFilterEnabled[cat] = !this.eventsFilterEnabled[cat];
                    cell.style.borderColor = this.eventsFilterEnabled[cat] ? '#4fc3f7' : 'transparent';
                    this.renderEventsMarkers();
                });
                grid.appendChild(cell);
            });
        });
    }

    /** Events surviving the category + name filters — shared by the marker
     *  renderer and the heatmap so both always show the same set. */
    filteredEventsData() {
        const nameTerms = this.eventsNameFilter
            .split(',')
            .map(s => s.trim().toLowerCase())
            .filter(Boolean);
        return this.eventsData.filter(e => {
            if (!this.eventsFilterEnabled[e.category]) return false;
            if (nameTerms.length && !nameTerms.some(t => e.name.toLowerCase().includes(t))) return false;
            return true;
        });
    }

    renderEventsMarkers() {
        if (!this.eventsLayer) return;
        this.eventsLayer.clearLayers();
        // The heatmap replaces the pins rather than sitting on top of them
        if (this.isChecked('event-heatmap')) {
            this.renderEventHeatmap();
            this.renderEventCoverageIndex();
            return;
        }
        // The icon depends only on the category, so build one per category
        if (!this._eventIconCache) this._eventIconCache = new Map();
        const eventIconFor = (category) => {
            let icon = this._eventIconCache.get(category);
            if (!icon) {
                icon = L.icon({
                    iconUrl: `images/events/${category}.png`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                });
                this._eventIconCache.set(category, icon);
            }
            return icon;
        };

        this.filteredEventsData().forEach(e => {
            const marker = L.marker([e.lat, e.lon], { icon: eventIconFor(e.category) });
            marker.bindPopup(`<strong>${HtmlUtils.escape(e.name)}</strong><br><em>${HtmlUtils.escape(e.category)}</em>`);
            marker.addTo(this.eventsLayer);
        });
        console.log(`Events markers: ${this.eventsLayer.getLayers().length}`);
        this.renderEventHeatmap();
        this.renderEventCoverageIndex();
    }

    async refreshModr() {
        if (!this.isChecked('feature-modr') || !this.modrLayer) return;

        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        if (!start || !end) return;

        if (this.modrLoading) return;
        this.modrLoading = true;

        const apiKey = localStorage.getItem('apiKey');
        const keyParam = apiKey ? `&key=${encodeURIComponent(apiKey)}` : '';
        const url = `${API_BASE_URL}/ria-attacks?startDate=${this.formatDateYMD(start)}&endDate=${this.formatDateYMD(end)}${keyParam}`;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            this.modrData = await response.json();
            this.renderModrMarkers();
        } catch (err) {
            console.error('Failed to load MoDR attacks:', err);
        } finally {
            this.modrLoading = false;
        }
    }

    /**
     * The front line the MoD's own reports imply (js/mod-line.js): MoDR places of the 14 days ending on the end
     * date, measured outward from RIA's zones of that day (or the nearest earlier one).
     */
    async refreshModLine() {
        const layer = this.modLineLayer;
        const statsEl = this.getEl('mod-line-stats');
        const token = (this.modLineToken = (this.modLineToken || 0) + 1);
        layer?.clearLayers();
        if (statsEl) statsEl.textContent = '';
        if (!layer || !this.isChecked('feature-mod-line')) return;

        const [start, end] = this.reportLineWindow();
        if (statsEl) statsEl.textContent = 'MoD line: loading…';
        try {
            const apiKey = localStorage.getItem('apiKey');
            const keyParam = apiKey ? `&key=${encodeURIComponent(apiKey)}` : '';
            const itemsP = fetch(`${API_BASE_URL}/ria-attacks?startDate=${this.formatDateYMD(start)}&endDate=${this.formatDateYMD(end)}${keyParam}`)
                .then(r => { if (!r.ok) throw new Error(`MoDR HTTP ${r.status}`); return r.json(); });
            const [ria, riaDay] = await this.latestPolygon(end, day =>
                MapLayers.mergedByDate.get(`ria:${day}`, () => this.layers._loadRiaMerged(day)));
            const items = await itemsP;
            if (token !== this.modLineToken) return;
            if (!ria) throw new Error('no RIA zones within a week of the end date');
            if (!Array.isArray(items) || !items.length) throw new Error('no MoDR places in the window');
            this.drawReportLine(layer, statsEl, ModLine.compute(items, ria), {
                label: 'MoD line', ref: 'RIA', refDay: riaDay, start, end,
                color: '#8b0000', pointColor: '#e67e22', behindText: 'inside RIA zone — left out'
            });
        } catch (err) {
            if (token !== this.modLineToken) return;
            console.error('MoD line unavailable:', err);
            if (statsEl) statsEl.textContent = `MoD line: ${err.message}`;
        }
    }

    /**
     * The same line from the General Staff's clash places (#source-gsua data), measured outward from DeepState's
     * red (occupied) area of the end date: the line Ukraine's own reports imply.
     */
    async refreshGsuaLine() {
        const layer = this.gsuaLineLayer;
        const statsEl = this.getEl('gsua-line-stats');
        const token = (this.gsuaLineToken = (this.gsuaLineToken || 0) + 1);
        layer?.clearLayers();
        if (statsEl) statsEl.textContent = '';
        if (!layer || !this.isChecked('feature-gsua-line')) return;

        const [start, end] = this.reportLineWindow();
        if (statsEl) statsEl.textContent = 'GSUA line: loading…';
        try {
            const gsua = this.sourceData.gsua;
            if (!gsua.location.length) {
                gsua.location = this.dataStore.normalizeLocationData(await this.dataStore.loadSourceData('engagements'));
            }
            const from = new Date(start); from.setHours(0, 0, 0, 0);
            const to = new Date(end); to.setHours(23, 59, 59, 999);
            const items = gsua.location
                .filter(x => x._date >= from && x._date <= to && Number.isFinite(x._lat) && Number.isFinite(x._lon))
                .map(x => ({ name: x.location, lat: x._lat, lng: x._lon, date: this.formatDateYMD(x._date), group: x.region }));
            const RED = ['#a52714', '#ff5252', '#880e4f', '#000000'];
            const [red, redDay] = await this.latestPolygon(end, day => MapLayers.mergedByDate.get(`ds-red:${day}`, async () => {
                const data = await TerritoryData.load(new Date(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8)));
                const polys = data.features
                    .filter(f => ['Polygon', 'MultiPolygon'].includes(f.geometry.type) && RED.includes(f.properties.stroke))
                    .flatMap(f => GeometryUtils.toTurfPolygons(f.geometry));
                return polys.reduce((merged, p) => (merged ? turf.union(merged, p) : p), null);
            }));
            if (token !== this.gsuaLineToken) return;
            if (!red) throw new Error('no DeepState map within a week of the end date');
            if (!items.length) throw new Error('no GSUA places in the window');
            this.drawReportLine(layer, statsEl, ModLine.compute(items, red), {
                label: 'GSUA line', ref: 'DeepState red', refDay: redDay, start, end,
                color: '#1f4e9c', pointColor: '#2e86de', behindText: 'inside DeepState red — left out'
            });
        } catch (err) {
            if (token !== this.gsuaLineToken) return;
            console.error('GSUA line unavailable:', err);
            if (statsEl) statsEl.textContent = `GSUA line: ${err.message}`;
        }
    }

    /** The 14 days ending on the map's end date. */
    reportLineWindow() {
        const end = new Date(this.endDate || this.maxDate || new Date());
        const start = new Date(end);
        start.setDate(start.getDate() - 13);
        return [start, end];
    }

    /** load(YYYYMMDD) on the end date, then up to 6 days earlier; [polygon, day] or [null]. */
    async latestPolygon(end, load) {
        const day = new Date(end);
        for (let i = 0; i < 7; i++, day.setDate(day.getDate() - 1)) {
            const poly = await load(this.formatDateYMD(day)).catch(() => null);
            if (poly) return [poly, day];
        }
        return [null, null];
    }

    drawReportLine(layer, statsEl, r, { label, ref, refDay, start, end, color, pointColor, behindText }) {
        L.geoJSON(r.bands, { style: { stroke: false, fillColor: color, fillOpacity: 0.18 }, interactive: false }).addTo(layer);
        r.runs.forEach(run => L.polyline(run, { color, weight: 3, dashArray: '8 6', interactive: false }).addTo(layer));
        const style = { contact: { color: pointColor, fillOpacity: 0.9 }, strike: { color: '#7f8c8d', fillOpacity: 0.7 }, behind: { color: pointColor, fillOpacity: 0 } };
        const kind = { contact: 'contact', strike: 'strike (beyond T)', behind: behindText };
        r.points.forEach(p => {
            L.circleMarker([p.lat, p.lng], { radius: 4, weight: 1.5, fillColor: style[p.cls].color, ...style[p.cls] })
                .bindPopup(`<strong>${HtmlUtils.escape(p.name)}</strong><br>${kind[p.cls]}: ${p.d.toFixed(1)} km from ${ref}'s edge`
                    + `<br>${HtmlUtils.escape(p.groups.join(', '))} · ${p.dates.length} day(s): ${p.dates.join(', ')}`)
                .addTo(layer);
        });
        const fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        if (statsEl) statsEl.textContent = `${label} ${fmt(start)}–${fmt(end)} (${ref} ${fmt(refDay)}): T = ${r.T} km · `
            + `${r.stats.contact} contact / ${r.stats.strike} strike / ${r.stats.behind} behind · band ${Math.round(r.stats.bandKm2).toLocaleString('en')} km²`;
    }

    renderModrMarkers() {
        if (!this.modrLayer) return;
        this.modrLayer.clearLayers();

        this.renderModrHeatmap();
        if (this.markerDisplayMode() === 'heatmap') return;

        const groups = {};
        this.modrData.forEach(item => {
            if (!item.lat || !item.lng) return;
            const key = `${item.lat},${item.lng}`;
            (groups[key] = groups[key] || []).push(item);
        });

        Object.values(groups).forEach(items => {
            const first = items[0];
            const icon = this.createColoredMarkerIcon('red', items.length);
            const marker = L.marker([first.lat, first.lng], { icon });
            const entries = items.map(item => {
                const linkHtml = item.link ? `<br>${HtmlUtils.link(item.link)}` : '';
                return `<strong>${HtmlUtils.escape(item.fullName || item.name)}</strong> <small>(${HtmlUtils.escape(item.date)})</small><br>${HtmlUtils.escape(item.text || '')}${linkHtml}`;
            }).join('<hr style="margin:6px 0;">');
            marker.bindPopup(`<em>${HtmlUtils.escape(first.area)}</em><br>${entries}`);
            marker.addTo(this.modrLayer);
        });
    }

    async refreshRiaEvents() {
        if (!this.isChecked('feature-ria-events') || !this.riaEventsLayer) return;

        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        if (!start || !end) return;

        if (this.riaEventsLoading) return;
        this.riaEventsLoading = true;

        const apiKey = localStorage.getItem('apiKey');
        const keyParam = apiKey ? `&key=${encodeURIComponent(apiKey)}` : '';
        const url = `${API_BASE_URL}/ria-events?startDate=${this.formatDateYMD(start)}&endDate=${this.formatDateYMD(end)}${keyParam}`;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            this.riaEventsData = await response.json();
            this.renderRiaEventsFilterList();
            const attr = this.getEl('ria-events-attribution');
            if (attr) attr.style.display = '';
        } catch (err) {
            console.error('Failed to load RIA events:', err);
        } finally {
            this.riaEventsLoading = false;
        }
    }

    riaEventCategoryColor(cat) {
        const colors = {
            'Удары Украины по наземным целям': { name: 'blue', hex: '#3388ff' },
            'Сбитые ракеты и беспилотники': { name: 'orange', hex: '#ff8800' },
            'Удары России по наземным целям': { name: 'red', hex: '#d33c3c' },
            'Населенные пункты за минувшие сутки': { name: 'violet', hex: '#8e44ad' }
        };
        return colors[cat] || { name: 'grey', hex: '#888888' };
    }

    renderRiaEventsFilterList() {
        const container = this.getEl('ria-events-filter-list');
        if (!container) return;

        const counts = {};
        this.riaEventsData.forEach(e => { counts[e.icon] = (counts[e.icon] || 0) + 1; });

        container.innerHTML = '';
        container.style.display = Object.keys(counts).length ? '' : 'none';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.placeholder = 'Filter by name (comma-separated)';
        nameInput.value = this.riaEventsNameFilter;
        nameInput.style.cssText = 'width:100%; box-sizing:border-box; margin-bottom:6px; padding:3px 6px; font-size:12px;';
        nameInput.addEventListener('input', () => {
            this.riaEventsNameFilter = nameInput.value;
            this.renderRiaEventsMarkers();
        });
        container.appendChild(nameInput);

        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid; grid-template-columns:repeat(3,1fr); gap:4px;';
        container.appendChild(grid);

        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        const days = (start && end)
            ? Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1)
            : 1;
        const threshold = days * 0.5;

        Object.entries(counts).forEach(([cat, count]) => {
            if (count < threshold) this.riaEventsFilterEnabled[cat] = false;
        });

        Object.entries(counts)
            .filter(([, count]) => count >= threshold)
            .sort(([, a], [, b]) => b - a)
            .forEach(([cat, count]) => {
                if (!(cat in this.riaEventsFilterEnabled)) this.riaEventsFilterEnabled[cat] = false;
                const colorHex = this.riaEventCategoryColor(cat).hex;
                const cell = document.createElement('div');
                cell.style.cssText = `display:flex; flex-direction:column; align-items:center; cursor:pointer; padding:3px; border-radius:4px; border:2px solid ${this.riaEventsFilterEnabled[cat] ? colorHex : 'transparent'}; user-select:none;`;
                const img = document.createElement('img');
                img.src = 'images/events/blue_explosion.png';
                img.title = `${cat} (${count})`;
                img.style.cssText = 'width:32px; height:32px; object-fit:contain;';
                const label = document.createElement('span');
                label.textContent = cat;
                label.style.cssText = 'font-size:9px; text-align:center; margin-top:2px; line-height:1.1;';
                const badge = document.createElement('span');
                badge.textContent = count;
                badge.style.cssText = 'font-size:10px;';
                cell.appendChild(img);
                cell.appendChild(label);
                cell.appendChild(badge);
                cell.addEventListener('click', () => {
                    this.riaEventsFilterEnabled[cat] = !this.riaEventsFilterEnabled[cat];
                    cell.style.borderColor = this.riaEventsFilterEnabled[cat] ? colorHex : 'transparent';
                    this.renderRiaEventsMarkers();
                });
                grid.appendChild(cell);
            });
    }

    /** RIA events surviving every filter — shared by the marker renderer and
     *  the custom-layer proximity filter so both see the same set. */
    filteredRiaEventsData() {
        const nameTerms = this.riaEventsNameFilter
            .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

        return this.riaEventsData.filter(e => {
            if (!e.lat || !e.lng) return false;
            if (!this.riaEventsFilterEnabled[e.icon]) return false;
            if (nameTerms.length && !nameTerms.some(t => (e.name || '').toLowerCase().includes(t))) return false;
            return true;
        });
    }

    renderRiaEventsMarkers() {
        if (!this.riaEventsLayer) return;
        this.riaEventsLayer.clearLayers();

        const groups = {};
        this.filteredRiaEventsData().forEach(e => {
            const key = `${e.lat},${e.lng},${e.icon}`;
            (groups[key] = groups[key] || []).push(e);
        });

        Object.values(groups).forEach(items => {
            const first = items[0];
            const icon = this.createColoredMarkerIcon(this.riaEventCategoryColor(first.icon).name, items.length);
            const marker = L.marker([first.lat, first.lng], { icon });
            const entries = items.map(e => {
                const linkHtml = e.link ? `<br>${HtmlUtils.link(e.link)}` : '';
                return `<strong>${HtmlUtils.escape(e.fullName || e.name)}</strong> <small>(${HtmlUtils.escape(e.date)})</small><br>${HtmlUtils.escape(e.text || '')}${linkHtml}`;
            }).join('<hr style="margin:6px 0;">');
            marker.bindPopup(`<em>${HtmlUtils.escape(first.area)}</em> — ${HtmlUtils.escape(first.icon)}<br>${entries}`);
            marker.addTo(this.riaEventsLayer);
        });
        console.log(`RIA events markers: ${this.riaEventsLayer.getLayers().length}`);
    }

    async refreshOwlEvents() {
        if (!this.isChecked('feature-owl-events') || !this.owlEventsLayer) return;

        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        if (!start || !end) return;

        if (this.owlEventsLoading) return;
        this.owlEventsLoading = true;

        const apiKey = localStorage.getItem('apiKey');
        const keyParam = apiKey ? `&key=${encodeURIComponent(apiKey)}` : '';
        const url = `${API_BASE_URL}/owl-events?startDate=${this.formatDateYMD(start)}&endDate=${this.formatDateYMD(end)}${keyParam}`;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const geojson = await response.json();
            this.owlEventsData = (geojson.features || []).map(f => {
                const [lng, lat] = f.geometry.coordinates;
                return { ...f.properties, lat, lng };
            });
            await this.loadOwlTerritoryContext();
            this.classifyOwlEventsTerritory();
            this.renderOwlEventsFilterList();
            this.charts?.onOwlEvents();
            const attr = this.getEl('owl-events-attribution');
            if (attr) attr.style.display = '';
        } catch (err) {
            console.error('Failed to load OWL events:', err);
        } finally {
            this.owlEventsLoading = false;
        }
    }

    /**
     * Territory buckets for the OWL event filter, for the currently selected end date:
     * Ukraine (UA-held), Occupied (inside a DeepState control polygon), Russia (outside the UA border).
     * Rebuilt only when the date changes — the point tests run once per event, not per filter click.
     */
    async loadOwlTerritoryContext() {
        const date = this.endDate || this.maxDate;
        if (!date) return null;

        const key = this.formatDateYMD(date);
        if (this._owlTerritoryContext && this._owlTerritoryContext.key === key) return this._owlTerritoryContext;

        const utils = new DeepUtils(null);
        try {
            // Not DeepUtils.loadTheBorder('ua') — that border stops at 45.2°N, which would
            // put all of Crimea in the Russia bucket instead of Occupied
            if (!this._uaBorderFeature) {
                const response = await fetch('data/ua.json');
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                this._uaBorderFeature = (await response.json()).features[0];
            }
            const data = await utils.addDeepMap(date);
            this._owlTerritoryContext = {
                key,
                uaBorder: this._uaBorderFeature,
                uaBbox: this._uaBorderFeature ? turf.bbox(this._uaBorderFeature) : null,
                occupied: utils.normalizePolygon(data.polygons).map(f => ({ feature: f, bbox: turf.bbox(f) }))
            };
        } catch (error) {
            console.warn('OWL events: territory filter unavailable', error);
            this._owlTerritoryContext = null;
        }
        return this._owlTerritoryContext;
    }

    owlEventTerritory(e) {
        const ctx = this._owlTerritoryContext;
        if (!ctx) return null;

        const inBbox = (bbox) => e.lng >= bbox[0] && e.lng <= bbox[2] && e.lat >= bbox[1] && e.lat <= bbox[3];
        const point = turf.point([e.lng, e.lat]);

        // No border loaded — everything stays Ukraine/Occupied rather than being mislabelled Russia
        if (ctx.uaBorder && !(inBbox(ctx.uaBbox) && turf.booleanPointInPolygon(point, ctx.uaBorder))) {
            return 'russia';
        }
        for (const o of ctx.occupied) {
            if (inBbox(o.bbox) && turf.booleanPointInPolygon(point, o.feature)) return 'occupied';
        }
        return 'ukraine';
    }

    classifyOwlEventsTerritory() {
        this.owlEventsData.forEach(e => {
            e.territory = (e.lat && e.lng) ? this.owlEventTerritory(e) : null;
        });
    }

    // images/events/ is asymmetric — most glyphs exist for both sides, a few only for one, and the
    // infrastructure ones have no side at all. A glyph is only used when it exists for that side.
    static get OWL_GLYPH_SIDES() {
        return {
            truck: 'both', drone: 'both', fire: 'both', death: 'both', plane: 'both',
            shelling: 'both', fighting: 'both', explosion: 'both', rocket: 'both',
            intercept: 'both', other: 'both',
            motorcycle: 'red', helicopter: 'red',
            sunk: 'blue', airdef_w: 'blue',
            flag: 'split',
            broken_bridge: 'neutral', purple_power_gold_w: 'neutral', eyeball: 'neutral'
        };
    }

    owlGlyphFile(glyph, side) {
        const availability = AttackMapDashboard.OWL_GLYPH_SIDES[glyph];
        if (availability === 'neutral') return `images/events/${glyph}.png`;
        if (availability === 'split') return `images/events/${side === 'red' ? 'red_flag_gold' : 'blue_flag'}.png`;
        return `images/events/${side}_${glyph}.png`;
    }

    // Colour says who acted, glyph says what happened. The event category always picks the glyph;
    // for strike/destruction it is refined by what was hit (kind), then by what hit it (weapon) —
    // the target is more informative than the delivery method, and weapon is filterable on its own.
    owlEventGlyph(e, side = 'blue') {
        const glyphs = {
            control: 'flag', sighting: 'eyeball', intercept: 'intercept',
            assault: 'fighting', strike: 'explosion', destruction: 'explosion',
            other: 'other'
        };
        const glyph = glyphs[e.event] || 'other';
        if (e.event !== 'strike' && e.event !== 'destruction') return glyph;

        const kindGlyphs = {
            infantry: 'fighting', position: 'fighting', crew: 'fighting', column: 'fighting',
            casualties: 'death',
            truck: 'truck', car: 'truck', pickup: 'truck', loaf: 'truck', bus: 'truck',
            fuel_truck: 'truck', ugv: 'truck', civilian_vehicle: 'truck', motorcycle: 'motorcycle',
            howitzer: 'shelling', mlrs: 'shelling', mortar: 'shelling',
            pantsir: 'airdef_w', buk: 'airdef_w', sam_long: 'airdef_w', radar: 'airdef_w',
            recon_uav: 'drone', attack_drone: 'drone', plane: 'plane', helicopter: 'helicopter',
            factory: 'fire', warehouse: 'fire', chemical: 'fire', refinery: 'fire',
            oil_depot: 'fire', gas_station: 'fire', pipeline: 'fire',
            substation: 'purple_power_gold_w', power_plant: 'purple_power_gold_w',
            bridge: 'broken_bridge', pontoon: 'broken_bridge',
            tanker: 'sunk', cargo_ship: 'sunk', boat: 'sunk'
        };
        // Side-specific fallbacks for glyphs that only exist in one colour
        const kindFallbacks = { motorcycle: 'truck', helicopter: 'plane' };

        const weaponGlyphs = {
            drone_strike: 'drone', drone_bomber: 'drone', uav_recon: 'drone',
            fpv: 'drone', fpv_fiber: 'drone', naval_drone: 'drone',
            missile: 'rocket', kab: 'explosion', mine: 'explosion',
            artillery: 'shelling', mlrs: 'shelling', arty_sys: 'shelling',
            small_arms: 'fighting'
        };

        const available = (g) => {
            const a = AttackMapDashboard.OWL_GLYPH_SIDES[g];
            return a === 'both' || a === 'neutral' || a === side;
        };

        let kindGlyph = kindGlyphs[e.kind];
        if (kindGlyph && !available(kindGlyph)) kindGlyph = kindFallbacks[kindGlyph];
        if (kindGlyph && available(kindGlyph)) return kindGlyph;

        // Kinds with no glyph of their own on purpose — armor has no artwork in images/events/,
        // the rest read fine as a plain explosion. Listed so only NEW vocabulary warns.
        const unglyphed = new Set([
            'tank', 'turtle_tank', 'bmp', 'btr', 'mt_lb', 'mrap', 'afv',
            'house', 'social', 'hangar', 'fortification',
            'railway', 'road', 'port', 'unknown'
        ]);

        // The API vocabulary is open-ended — surface additions instead of silently defaulting
        if (!unglyphed.has(e.kind)) this.warnOwlUnmapped('kind', e.kind, kindGlyphs);
        this.warnOwlUnmapped('weapon', e.weapon, weaponGlyphs);

        return weaponGlyphs[e.weapon] || glyph;
    }

    warnOwlUnmapped(field, value, table) {
        if (!value || table[value]) return;
        if (!this._owlUnmapped) this._owlUnmapped = new Set();
        const key = `${field}:${value}`;
        if (this._owlUnmapped.has(key)) return;
        this._owlUnmapped.add(key);
        console.warn(`OWL events: unmapped ${field} "${value}" — falling back`);
    }

    owlEventCategoryIcon(category) {
        return this.owlGlyphFile(this.owlEventGlyph({ event: category }), 'blue');
    }

    owlEventIconUrl(e) {
        const side = e.actor === 'RU' ? 'red' : 'blue';
        return this.owlGlyphFile(this.owlEventGlyph(e, side), side);
    }

    /**
     * Target › kind tree. Every kind belongs to exactly one target, so checking a target writes
     * through to its kinds — that is what lets the panel filter at either level.
     */
    owlEventKindKey(e) {
        return `${e.target ?? 'unknown'}|${e.kind ?? 'unknown'}`;
    }

    renderOwlEventsNestedFilter(container) {
        const counts = {};
        this.owlEventsData.forEach(e => {
            const target = e.target ?? 'unknown';
            const kind = e.kind ?? 'unknown';
            if (!counts[target]) counts[target] = {};
            counts[target][kind] = (counts[target][kind] || 0) + 1;
        });

        const details = document.createElement('details');
        details.style.cssText = 'margin-bottom:3px;';
        const summary = document.createElement('summary');
        summary.style.cssText = 'cursor:pointer; font-size:11px; color:#aaa; display:flex; align-items:center; gap:5px;';
        const summaryText = document.createElement('span');
        summaryText.textContent = `Target / Kind (${Object.keys(counts).length})`;
        summary.appendChild(summaryText);

        const targetBoxes = [];
        const masterCb = document.createElement('input');
        masterCb.type = 'checkbox';
        masterCb.title = 'Select/deselect all targets';
        masterCb.style.cssText = 'margin-left:auto;';
        masterCb.addEventListener('click', (ev) => ev.stopPropagation());
        masterCb.addEventListener('change', () => {
            // Read once — each setTarget() runs syncTarget(), which rewrites masterCb.checked
            // from the targets processed so far
            const on = masterCb.checked;
            targetBoxes.forEach(setTarget => setTarget(on));
            masterCb.checked = on;
            this.renderOwlEventsMarkers();
        });
        summary.appendChild(masterCb);
        details.appendChild(summary);

        const list = document.createElement('div');
        list.style.cssText = 'margin-top:3px; max-height:180px; overflow-y:auto;';

        const targetTotal = (kinds) => Object.values(kinds).reduce((a, b) => a + b, 0);

        Object.entries(counts)
            .sort(([, a], [, b]) => targetTotal(b) - targetTotal(a))
            .forEach(([target, kinds]) => {
                const targetRow = document.createElement('label');
                targetRow.style.cssText = 'display:flex; align-items:center; gap:3px; font-size:10px; cursor:pointer; white-space:nowrap;';
                const targetCb = document.createElement('input');
                targetCb.type = 'checkbox';
                targetRow.appendChild(targetCb);
                targetRow.appendChild(document.createTextNode(`${target} (${targetTotal(kinds)})`));

                const kindList = document.createElement('div');
                kindList.style.cssText = 'display:flex; flex-wrap:wrap; gap:3px 6px; margin:1px 0 3px 14px;';
                const kindBoxes = [];

                Object.entries(kinds)
                    .sort(([, a], [, b]) => b - a)
                    .forEach(([kind, count]) => {
                        const key = `${target}|${kind}`;
                        const kindRow = document.createElement('label');
                        kindRow.style.cssText = 'display:flex; align-items:center; gap:3px; font-size:10px; color:#aaa; cursor:pointer; white-space:nowrap;';
                        const kindCb = document.createElement('input');
                        kindCb.type = 'checkbox';
                        kindCb.dataset.key = key;
                        kindCb.checked = this.owlEventsKindFilter[key] !== false;
                        kindCb.addEventListener('change', () => {
                            this.owlEventsKindFilter[key] = kindCb.checked;
                            syncTarget();
                            this.renderOwlEventsMarkers();
                        });
                        kindBoxes.push(kindCb);
                        kindRow.appendChild(kindCb);
                        kindRow.appendChild(document.createTextNode(`${kind} (${count})`));
                        kindList.appendChild(kindRow);
                    });

                // Kinds are the single source of truth — the target box only reflects and drives
                // them, so checking one kind under a cleared target brings that kind back
                const syncTarget = () => {
                    const checked = kindBoxes.filter(cb => cb.checked).length;
                    targetCb.checked = checked > 0;
                    targetCb.indeterminate = checked > 0 && checked < kindBoxes.length;
                    masterCb.checked = targetBoxes.length > 0 && targetBoxes.every(t => t.isOn());
                };

                const setTarget = (on) => {
                    kindBoxes.forEach(cb => {
                        cb.checked = on;
                        this.owlEventsKindFilter[cb.dataset.key] = on;
                    });
                    syncTarget();
                };
                setTarget.isOn = () => targetCb.checked && !targetCb.indeterminate;

                targetCb.addEventListener('change', () => {
                    setTarget(targetCb.checked);
                    this.renderOwlEventsMarkers();
                });
                targetBoxes.push(setTarget);

                syncTarget();
                list.appendChild(targetRow);
                list.appendChild(kindList);
            });

        details.appendChild(list);
        container.appendChild(details);
    }

    renderOwlEventsCheckboxFilter(container, label, field, filterState, opts = {}) {
        const counts = {};
        this.owlEventsData.forEach(e => { counts[e[field]] = (counts[e[field]] || 0) + 1; });

        const details = document.createElement('details');
        details.style.cssText = 'margin-bottom:3px;';
        const summary = document.createElement('summary');
        summary.style.cssText = 'cursor:pointer; font-size:11px; color:#aaa; display:flex; align-items:center; gap:5px;';
        const summaryText = document.createElement('span');
        summaryText.textContent = `${label} (${Object.keys(counts).length})`;
        summary.appendChild(summaryText);

        const checkboxes = [];
        let masterCb = null;

        if (opts.selectAll) {
            masterCb = document.createElement('input');
            masterCb.type = 'checkbox';
            masterCb.title = `Select/deselect all ${label.toLowerCase()}`;
            masterCb.style.cssText = 'margin-left:auto;';
            masterCb.addEventListener('click', (ev) => ev.stopPropagation());
            masterCb.addEventListener('change', () => {
                checkboxes.forEach(cb => {
                    cb.checked = masterCb.checked;
                    filterState[cb.dataset.value] = masterCb.checked;
                });
                this.renderOwlEventsMarkers();
            });
            summary.appendChild(masterCb);
        }
        details.appendChild(summary);

        const list = document.createElement('div');
        list.style.cssText = 'display:flex; flex-wrap:wrap; gap:3px 6px; margin-top:3px; max-height:100px; overflow-y:auto;';

        Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .forEach(([value, count]) => {
                const itemLabel = document.createElement('label');
                itemLabel.style.cssText = 'display:flex; align-items:center; gap:3px; font-size:10px; cursor:pointer; white-space:nowrap;';
                const cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.checked = filterState[value] !== false;
                cb.dataset.value = value;
                cb.addEventListener('change', () => {
                    filterState[value] = cb.checked;
                    if (masterCb) masterCb.checked = checkboxes.every(c => c.checked);
                    this.renderOwlEventsMarkers();
                });
                checkboxes.push(cb);
                itemLabel.appendChild(cb);
                itemLabel.appendChild(document.createTextNode(`${value} (${count})`));
                list.appendChild(itemLabel);
            });
        if (masterCb) masterCb.checked = checkboxes.every(c => c.checked);
        details.appendChild(list);
        container.appendChild(details);
    }

    renderOwlEventsFilterList() {
        const container = this.getEl('owl-events-filter-list');
        if (!container) return;

        const counts = {};
        this.owlEventsData.forEach(e => { counts[e.event] = (counts[e.event] || 0) + 1; });

        container.innerHTML = '';
        container.style.display = Object.keys(counts).length ? '' : 'none';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.placeholder = 'Filter by description (comma-separated)';
        nameInput.value = this.owlEventsNameFilter;
        nameInput.style.cssText = 'width:100%; box-sizing:border-box; margin-bottom:6px; padding:3px 6px; font-size:12px;';
        nameInput.addEventListener('input', () => {
            this.owlEventsNameFilter = nameInput.value;
            this.renderOwlEventsMarkers();
        });
        container.appendChild(nameInput);

        const sideRow = document.createElement('div');
        sideRow.style.cssText = 'display:flex; gap:10px; margin-bottom:6px;';
        const flags = { RU: '🇷🇺', UA: '🇺🇦' };
        ['RU', 'UA'].forEach(actor => {
            const label = document.createElement('label');
            label.title = actor === 'RU' ? "RU's targets (events on UA side)" : "UA's targets (events on RU side)";
            label.style.cssText = 'display:flex; align-items:center; gap:4px; font-size:16px; cursor:pointer;';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = this.owlEventsActorFilter[actor];
            cb.addEventListener('change', () => {
                this.owlEventsActorFilter[actor] = cb.checked;
                this.renderOwlEventsMarkers();
            });
            label.appendChild(cb);
            label.appendChild(document.createTextNode(flags[actor]));
            sideRow.appendChild(label);
        });
        container.appendChild(sideRow);

        const territoryCounts = {};
        this.owlEventsData.forEach(e => {
            if (e.territory) territoryCounts[e.territory] = (territoryCounts[e.territory] || 0) + 1;
        });
        if (Object.keys(territoryCounts).length) {
            const territoryRow = document.createElement('div');
            territoryRow.style.cssText = 'display:flex; gap:10px; margin-bottom:6px; flex-wrap:wrap;';
            const labels = { ukraine: 'Ukraine', occupied: 'Occupied', russia: 'Russia' };
            Object.entries(labels).forEach(([territory, text]) => {
                const label = document.createElement('label');
                label.title = territory === 'occupied'
                    ? 'Ukrainian territory inside a DeepState control polygon'
                    : territory === 'russia' ? 'Outside the Ukrainian border' : 'Ukrainian-held territory';
                label.style.cssText = 'display:flex; align-items:center; gap:3px; font-size:10px; cursor:pointer; white-space:nowrap;';
                const cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.checked = this.owlEventsTerritoryFilter[territory] !== false;
                cb.addEventListener('change', () => {
                    this.owlEventsTerritoryFilter[territory] = cb.checked;
                    this.renderOwlEventsMarkers();
                });
                label.appendChild(cb);
                label.appendChild(document.createTextNode(`${text} (${territoryCounts[territory] || 0})`));
                territoryRow.appendChild(label);
            });
            container.appendChild(territoryRow);
        }

        this.renderOwlEventsCheckboxFilter(container, 'Weapon', 'weapon', this.owlEventsWeaponFilter, { selectAll: true });
        this.renderOwlEventsNestedFilter(container);
        this.renderOwlEventsCheckboxFilter(container, 'Outcome', 'outcome', this.owlEventsOutcomeFilter);

        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid; grid-template-columns:repeat(3,1fr); gap:4px;';
        container.appendChild(grid);

        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        const days = (start && end)
            ? Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1)
            : 1;
        const threshold = days * 0.5;

        Object.entries(counts).forEach(([cat, count]) => {
            if (count < threshold) this.owlEventsFilterEnabled[cat] = false;
        });

        Object.entries(counts)
            .filter(([, count]) => count >= threshold)
            .sort(([, a], [, b]) => b - a)
            .forEach(([cat, count]) => {
                if (!(cat in this.owlEventsFilterEnabled)) this.owlEventsFilterEnabled[cat] = false;
                const cell = document.createElement('div');
                cell.style.cssText = `display:flex; flex-direction:column; align-items:center; cursor:pointer; padding:3px; border-radius:4px; border:2px solid ${this.owlEventsFilterEnabled[cat] ? '#4fc3f7' : 'transparent'}; user-select:none;`;
                const img = document.createElement('img');
                img.src = this.owlEventCategoryIcon(cat);
                img.title = `${cat} (${count})`;
                img.style.cssText = 'width:32px; height:32px; object-fit:contain;';
                const label = document.createElement('span');
                label.textContent = cat;
                label.style.cssText = 'font-size:9px; text-align:center; margin-top:2px; line-height:1.1;';
                const badge = document.createElement('span');
                badge.textContent = count;
                badge.style.cssText = 'font-size:10px;';
                cell.appendChild(img);
                cell.appendChild(label);
                cell.appendChild(badge);
                cell.addEventListener('click', () => {
                    this.owlEventsFilterEnabled[cat] = !this.owlEventsFilterEnabled[cat];
                    cell.style.borderColor = this.owlEventsFilterEnabled[cat] ? '#4fc3f7' : 'transparent';
                    this.renderOwlEventsMarkers();
                });
                grid.appendChild(cell);
            });
    }

    /** OWL events surviving every filter — shared by the marker renderer and
     *  the heatmap so both always show the same set. */
    filteredOwlEventsData() {
        const nameTerms = this.owlEventsNameFilter
            .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

        return this.owlEventsData.filter(e => {
            if (!e.lat || !e.lng) return false;
            if (!this.owlEventsFilterEnabled[e.event]) return false;
            // RU checkbox shows Russia's targets (events on the UA side); UA checkbox shows Ukraine's targets (events on the RU side)
            if (e.side === 'UA' && !this.owlEventsActorFilter.RU) return false;
            if (e.side === 'RU' && !this.owlEventsActorFilter.UA) return false;
            if (this.owlEventsOutcomeFilter[e.outcome] === false) return false;
            if (this.owlEventsKindFilter[this.owlEventKindKey(e)] === false) return false;
            if (this.owlEventsWeaponFilter[e.weapon] === false) return false;
            if (e.territory && this.owlEventsTerritoryFilter[e.territory] === false) return false;
            if (nameTerms.length && !nameTerms.some(t => (e.desc || '').toLowerCase().includes(t))) return false;
            return true;
        });
    }

    renderOwlEventsMarkers() {
        if (!this.owlEventsLayer) return;
        this.owlEventsLayer.clearLayers();
        // The heatmap replaces the pins rather than sitting on top of them
        if (this.isChecked('event-heatmap')) {
            this.renderEventHeatmap();
            this.renderEventCoverageIndex();
            return;
        }

        // The icon depends only on the resolved url, so build one per distinct url
        if (!this._owlEventIconCache) this._owlEventIconCache = new Map();
        const owlIconFor = (e) => {
            const url = this.owlEventIconUrl(e);
            // Neither side claimed — show the category glyph, desaturated
            const className = (e.actor === 'RU' || e.actor === 'UA') ? '' : 'owl-actor-unknown';
            const key = `${url}|${className}`;
            let icon = this._owlEventIconCache.get(key);
            if (!icon) {
                icon = L.icon({
                    iconUrl: url,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8],
                    className
                });
                this._owlEventIconCache.set(key, icon);
            }
            return icon;
        };

        this.filteredOwlEventsData().forEach(e => {
            const marker = L.marker([e.lat, e.lng], { icon: owlIconFor(e) });
            const links = (e.src || []).map((s, i) => HtmlUtils.link(s, `Source${e.src.length > 1 ? ` ${i + 1}` : ''}`)).join(' ');
            marker.bindPopup(`
                <strong>${HtmlUtils.escape(e.event)}</strong> <small>(${HtmlUtils.escape(e.actor)} → ${HtmlUtils.escape(e.side)}, ${HtmlUtils.escape(e.date)})</small><br>
                ${HtmlUtils.escape(e.desc || '')}<br>
                <small>Weapon: ${HtmlUtils.escape(e.weapon)} · Target: ${HtmlUtils.escape(e.target)}${e.kind ? ` › ${HtmlUtils.escape(e.kind)}` : ''} · Outcome: ${HtmlUtils.escape(e.outcome)}</small><br>
                ${links}
            `);
            marker.addTo(this.owlEventsLayer);
        });
        console.log(`OWL events markers: ${this.owlEventsLayer.getLayers().length}`);
        this.renderEventHeatmap();
        this.renderEventCoverageIndex();
    }

    /**
     * Flat [{lat, lng}] of every currently-visible event from the sources that
     * feed the heatmap and the coverage index (Perpetua Events + OWL).
     */
    collectEventPoints() {
        const points = [];
        if (this.isChecked('feature-events')) {
            this.filteredEventsData().forEach(e => {
                if (e.lat && e.lon) points.push({ lat: e.lat, lng: e.lon });
            });
        }
        if (this.isChecked('feature-owl-events')) {
            this.filteredOwlEventsData().forEach(e => {
                points.push({ lat: e.lat, lng: e.lng });
            });
        }
        return points;
    }

    /**
     * Density surface over the visible events. Co-located events are binned to
     * 4 decimals so repeats at one place reinforce instead of counting once.
     */
    renderEventHeatmap() {
        if (this.eventHeatmapLayer) {
            this.map.removeLayer(this.eventHeatmapLayer);
            this.eventHeatmapLayer = null;
        }
        if (!this.isChecked('event-heatmap')) return;

        const groups = {};
        this.collectEventPoints().forEach(({ lat, lng }) => {
            const key = `${lat.toFixed(4)}_${lng.toFixed(4)}`;
            if (!groups[key]) groups[key] = { lat, lng, count: 0 };
            groups[key].count++;
        });

        const heatData = Object.values(groups).map(g => [g.lat, g.lng, g.count]);
        if (!heatData.length) {
            console.log('Event heatmap: no events to plot');
            return;
        }

        const maxCount = Math.max(...heatData.map(d => d[2]));
        this.eventHeatmapLayer = L.heatLayer(heatData, {
            radius: 25,
            blur: 20,
            maxZoom: 10,
            max: maxCount,
            gradient: { 0.2: 'blue', 0.4: 'cyan', 0.6: 'lime', 0.8: 'yellow', 1.0: 'red' }
        }).addTo(this.map);
        console.log(`Event heatmap: ${heatData.length} bins, max ${maxCount} per bin`);
    }

    /**
     * Shared bin-and-render for the source heatmaps used by the 'heatmap' marker
     * display mode. Returns the layer, or null when there is nothing to plot.
     * Points are binned to 4 decimals so repeats at one place reinforce.
     */
    buildSourceHeatLayer(points, gradient, label) {
        const groups = {};
        points.forEach(({ lat, lng }) => {
            if (!(lat && lng)) return;
            const key = `${lat.toFixed(4)}_${lng.toFixed(4)}`;
            if (!groups[key]) groups[key] = { lat, lng, count: 0 };
            groups[key].count++;
        });

        const heatData = Object.values(groups).map(g => [g.lat, g.lng, g.count]);
        if (!heatData.length) return null;

        const maxCount = Math.max(...heatData.map(d => d[2]));
        console.log(`${label} heatmap: ${heatData.length} bins, max ${maxCount} per bin`);
        const { radius, blur } = this.heatRadiusForZoom();
        const layer = L.heatLayer(heatData, {
            radius,
            blur,
            maxZoom: 10,
            max: AttackMapDashboard.HEAT_FULL_INTENSITY,
            gradient,
            pane: 'sourceHeat'
        }).addTo(this.map);
        // Screen blending inside the isolated pane: red + blue reads purple
        // instead of whichever canvas is on top winning
        if (layer._canvas) layer._canvas.style.mixBlendMode = 'screen';
        return layer;
    }

    /** Glow radius/blur for the current zoom, so the surfaces stay continuous
     *  instead of separating into isolated flashes as you zoom in. */
    heatRadiusForZoom() {
        const zoom = this.map ? this.map.getZoom() : AttackMapDashboard.HEAT_REF_ZOOM;
        const scale = Math.pow(2, (zoom - AttackMapDashboard.HEAT_REF_ZOOM) * AttackMapDashboard.HEAT_ZOOM_EXPONENT);
        const [min, max] = AttackMapDashboard.HEAT_RADIUS_RANGE;
        const radius = Math.round(Math.min(max, Math.max(min, AttackMapDashboard.HEAT_BASE_RADIUS * scale)));
        return { radius, blur: Math.round(radius * 0.8) };
    }

    /** Resize the existing surfaces in place on zoom — cheaper than rebinning. */
    rescaleSourceHeatmaps() {
        const layers = [this.gsuaHeatLayer, this.modrHeatLayer].filter(Boolean);
        if (!layers.length) return;
        const { radius, blur } = this.heatRadiusForZoom();
        layers.forEach(layer => layer.setOptions({ radius, blur }));
    }

    /** Blue density surface over the GSUA location markers. */
    renderGsuaHeatmap() {
        if (this.gsuaHeatLayer) {
            this.map.removeLayer(this.gsuaHeatLayer);
            this.gsuaHeatLayer = null;
        }
        if (this.markerDisplayMode() !== 'heatmap' || this.isChecked('hide-markers')) return;

        const points = this.filterDataByDateRange().locationData
            .map(item => ({ lat: parseFloat(item.Lat), lng: parseFloat(item.Lon) }));
        this.gsuaHeatLayer = this.buildSourceHeatLayer(
            points, AttackMapDashboard.HEAT_GRADIENT_BLUE, 'GSUA'
        );
    }

    /** Red density surface over the MoDR attack markers. */
    renderModrHeatmap() {
        if (this.modrHeatLayer) {
            this.map.removeLayer(this.modrHeatLayer);
            this.modrHeatLayer = null;
        }
        if (this.markerDisplayMode() !== 'heatmap') return;

        const points = (this.modrData || []).map(item => ({ lat: item.lat, lng: item.lng }));
        this.modrHeatLayer = this.buildSourceHeatLayer(
            points, AttackMapDashboard.HEAT_GRADIENT_RED, 'MoDR'
        );
    }

    /**
     * Reporting-coverage index: geolocated events per GSUA-reported attack, per
     * frontline region. A low index means heavy reported fighting with little
     * geolocated evidence — i.e. an under-reported area.
     */
    renderEventCoverageIndex() {
        if (!this.eventCoverageLabels) {
            this.eventCoverageLabels = L.layerGroup().addTo(this.map);
        }
        this.eventCoverageLabels.clearLayers();
        if (!this.isChecked('event-coverage')) return;

        const directionData = this.filterDataByDateRange().directionData;
        if (!directionData.length) {
            console.log('Coverage index: no GSUA direction data — enable "GSUA direction" for the selected range');
            return;
        }
        const attacksByRegion = this.calculateAttackStatistics(directionData).regions;

        const regions = AttackMapDashboard.TACTICAL_REGIONS;
        const eventsByRegion = {};
        regions.forEach(name => { eventsByRegion[name] = 0; });
        let outOfRegion = 0;

        this.collectEventPoints().forEach(({ lat, lng }) => {
            const point = turf.point([lng, lat]);
            const region = regions.find(name => {
                const polygon = this.regionPolygonCache.get(name);
                if (!polygon) return false;
                try {
                    return turf.booleanPointInPolygon(point, polygon);
                } catch (e) {
                    return false;
                }
            });
            if (region) eventsByRegion[region]++;
            else outOfRegion++;
        });

        // Scale is self-calibrating: each region is judged against the overall
        // events-per-attack ratio for this date range, not a fixed threshold.
        const rows = regions
            .filter(name => (attacksByRegion[name] || 0) > 0)
            .map(name => ({
                name,
                attacks: attacksByRegion[name],
                events: eventsByRegion[name],
                index: eventsByRegion[name] / attacksByRegion[name]
            }));

        const totalAttacks = rows.reduce((sum, r) => sum + r.attacks, 0);
        const totalEvents = rows.reduce((sum, r) => sum + r.events, 0);
        const overall = totalAttacks ? totalEvents / totalAttacks : 0;

        console.log(`Reporting coverage ${this.formatDate(this.startDate)} → ${this.formatDate(this.endDate)} (overall ${overall.toFixed(2)} events/attack):`);
        if (!rows.length) {
            console.log('  (no region with reported attacks in range)');
        }

        rows.forEach(({ name, attacks, events, index }) => {
            const relative = overall ? index / overall : 1;
            const color = relative < 0.66 ? 'red' : relative > 1.5 ? 'green' : 'orange';
            const verdict = color === 'red' ? 'under-reported' : color === 'green' ? 'well covered' : 'typical';
            console.log(`  ${name}: ${index.toFixed(2)} (${events} events / ${attacks} attacks) — ${verdict}`);

            const coordinates = this.regionCoordinates[name];
            if (!coordinates) return;
            const text = index.toFixed(2);
            const w = Math.max(40, text.length * 10 + 16);
            const h = 26;
            const icon = L.divIcon({
                className: `attack-label border-${color}`,
                html: `<div style="font-size:14px; line-height:1;">${text}</div>`,
                iconSize: [w, h],
                iconAnchor: [w / 2, h / 2]
            });
            L.marker(coordinates, { icon })
                .bindTooltip(`${name}: ${events} events / ${attacks} attacks — ${verdict}`)
                .addTo(this.eventCoverageLabels);
        });

        console.log(`  outside frontline regions: ${outOfRegion} events (heatmap only)`);
    }

    /**
     * Format date for display
     */
    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    /**
     * Initialize date slider
     */
    initSlider(minDate, maxDate, firstDate = 0, lastDate = 0) {
        const slider = this.getEl('date-slider');
        if (!slider) {
            return;
        }

        if (slider.noUiSlider) {
            slider.noUiSlider.destroy();
        }

        const startTimestamp = new Date(firstDate || minDate).getTime();
        const endTimestamp = new Date(lastDate || maxDate).getTime();

        const sliderConfig = {
            start: [startTimestamp, endTimestamp],
            connect: true,
            step: 86400000,
            range: {
                'min': new Date(minDate).getTime(),
                'max': new Date(maxDate).getTime()
            }
        };

        if (this.sliderLock) {
            Object.assign(sliderConfig, {
                behaviour: 'drag',
                margin: this.sliderLock,
                limit: this.sliderLock
            });
        }

        noUiSlider.create(slider, sliderConfig);

        slider.noUiSlider.on('update', (values) => {
            this.startDate = new Date(parseInt(values[0]));
            this.endDate = new Date(parseInt(values[1]));

            const dateLabel = this.getEl('date');
            if (dateLabel) {
                dateLabel.textContent = `${this.formatDate(this.startDate)} - ${this.formatDate(this.endDate)}`;
            }

            this.scheduleUpdateMap();
            const mapStyleEl = this.getEl('map-style');
            if (this.mapStyles[mapStyleEl?.value]?.dated) {
                // Key on both dates: while comparing, the start handle drives the
                // basemap and the end handle drives the clipped compare layer.
                const key = `${MapLayers.isoDate(this.startDate)}|${MapLayers.isoDate(this.endDate)}`;
                if (key !== this._lastNasaDate) {
                    this._lastNasaDate = key;
                    this.layers.setBaseLayer(mapStyleEl.value);
                    this.layers.refreshNasaCompare();
                }
            }
            this.syncDiffSliceRange();
            // Charts read dashboard.startDate/endDate and debounce themselves. Hooked
            // inside this handler because initSlider() destroys and re-creates the
            // slider, which would silently drop an externally attached listener.
            this.charts?.onDateChange();
            this.weather?.onDateChange();
            // Playback owns an awaited refresh for each frame. Manual dragging
            // still debounces requests until the slider settles.
            if (this.isPlaying) return;
            this.scheduleDateDependentRefreshes();
        });
    }

    /** Manual slider changes debounce; playback calls the same work immediately. */
    scheduleDateDependentRefreshes() {
        clearTimeout(this.dateRefreshDebounce);
        this.dateRefreshDebounce = setTimeout(() => {
            this.dateRefreshDebounce = null;
            this.refreshDateDependentLayers();
        }, 800);
    }

    refreshDateDependentLayers() {
        clearTimeout(this.dateRefreshDebounce);
        this.dateRefreshDebounce = null;
        const refresh = async () => {
            const jobs = [];
            const run = (label, work) => jobs.push(Promise.resolve().then(work).catch(error => {
                console.warn(`${label} refresh failed:`, error);
            }));
            run('Daily positions', () => this.updateDailyPositions?.());
            if (this.isChecked('position-change')) run('Position changes', () => this.renderPositionChanges?.());
            if (this.isChecked('feature-events')) run('Events', () => this.refreshEvents());
            if (this.isChecked('feature-ditches')) run('Ditches', () => this.refreshDitches());
            if (this.isChecked('feature-modr')) run('MoDR events', () => this.refreshModr());
            if (this.isChecked('feature-mod-line')) run('MoD line', () => this.refreshModLine());
            if (this.isChecked('feature-gsua-line')) run('GSUA line', () => this.refreshGsuaLine());
            if (this.isChecked('feature-ria-events')) run('RIA events', () => this.refreshRiaEvents());
            if (this.isChecked('feature-owl-events')) run('OWL events', () => this.refreshOwlEvents());
            if (this.isChecked('diff-area')) run('DeepState', () => this.renderDeepLayer?.());
            if (this.isChecked('ru-shadow')) run('Reach bands', () => this.layers.renderRuShadow());
            for (const [toggle, method] of [
                ['amk-overlay', 'toggleAmkOverlay'], ['radov-overlay', 'toggleRadovOverlay'],
                ['isw-overlay', 'toggleIswOverlay'], ['suriyak-overlay', 'toggleSuriyakOverlay'],
                ['ria-overlay', 'toggleRiaOverlay'], ['creamy-overlay', 'toggleCreamyOverlay'],
                ['firms-overlay', 'toggleFirmsOverlay']
            ]) {
                if (this.isChecked(toggle)) run(toggle, () => this.layers[method](true));
            }
            if (this.isChecked('hex-tiles')) run('Hex tiles', () => this.refreshHexTiles?.());
            if (this.getEl('show-settlement-timeline')?.value) run('Settlement timeline', () => this.renderSettlementTimeline());
            if (this.isChecked('settlement-progress-heatmap')) run('Settlement heatmap', () => this.renderSettlementProgressHeatmap());
            await Promise.all(jobs);
            // These summaries depend on the layers/feeds loaded above.
            await Promise.allSettled([
                Promise.resolve().then(() => this.charts?.refresh()),
                Promise.resolve().then(() => { if (this.isChecked('event-coverage')) return this.renderEventCoverageIndex(); }),
                Promise.resolve().then(() => { if (this.isChecked('diff-highlight')) return this.updateOverlayDiffTotals?.(); })
            ]);
        };
        const pending = refresh();
        this.dateRefreshPromise = pending;
        pending.finally(() => { if (this.dateRefreshPromise === pending) this.dateRefreshPromise = null; });
        return pending;
    }

    initDiffSlices() {
        const countEl = this.getEl('diff-slices-count');
        if (!countEl) {
            return;
        }
        const count = parseInt(countEl.value, 10) || 0;
        this.setDiffSliceCount(count);
    }

    setDiffSliceCount(count) {
        const clamped = Math.max(0, Math.min(5, count));
        const countEl = this.getEl('diff-slices-count');
        if (countEl) {
            countEl.value = clamped;
        }
        this.diffSliceCount = clamped;
        const sliderEl = this.getEl('diff-slices-slider');
        if (!sliderEl) {
            return;
        }
        if (sliderEl.noUiSlider) {
            sliderEl.noUiSlider.destroy();
        }
        this.diffSliceSlider = null;
        this.diffSliceDates = [];

        if (clamped === 0) {
            this.updateDiffSliceLabels();
            this.scheduleUpdateMap();
            this.scheduleDateDependentRefreshes();
            return;
        }

        const startValues = this.getDiffSliceStartValues(clamped);
        noUiSlider.create(sliderEl, {
            start: startValues,
            connect: false,
            step: 86400000,
            range: {
                min: this.getDiffSliceRangeStart(),
                max: this.getDiffSliceRangeEnd()
            }
        });

        this.diffSliceSlider = sliderEl.noUiSlider;
        this.diffSliceSlider.on('update', (values) => {
            this.diffSliceDates = values.map(value => new Date(parseInt(value, 10)));
            this.updateDiffSliceLabels();
            this.scheduleUpdateMap();
            // Slice boundaries decide what the territory layers draw, and only
            // refreshDateDependentLayers redraws them — scheduleUpdateMap is markers
            // and statistics. Same 800ms debounce the date slider drags through.
            this.scheduleDateDependentRefreshes();
        });
    }

    getDiffSliceRangeStart() {
        const start = this.startDate || this.minDate;
        return start ? start.getTime() : Date.now();
    }

    getDiffSliceRangeEnd() {
        const end = this.endDate || this.maxDate;
        return end ? end.getTime() : Date.now();
    }

    getDiffSliceStartValues(count) {
        const start = this.startDate || this.minDate;
        const end = this.endDate || this.maxDate;
        if (!start || !end) {
            return [];
        }
        const startMs = start.getTime();
        const endMs = end.getTime();
        const span = endMs - startMs;
        if (span <= 0) {
            return [];
        }
        const values = [];
        for (let i = 1; i <= count; i++) {
            values.push(startMs + (span * i) / (count + 1));
        }
        return values;
    }

    syncDiffSliceRange() {
        if (!this.diffSliceSlider || !this.diffSliceCount) {
            return;
        }
        const startMs = this.getDiffSliceRangeStart();
        const endMs = this.getDiffSliceRangeEnd();
        const span = endMs - startMs;
        if (span <= 0) {
            return;
        }
        let ratios = [];
        if (this.diffSliceDates.length === this.diffSliceCount) {
            ratios = this.diffSliceDates.map(date => (date.getTime() - startMs) / span);
        } else {
            for (let i = 1; i <= this.diffSliceCount; i++) {
                ratios.push(i / (this.diffSliceCount + 1));
            }
        }
        const values = ratios.map(ratio => {
            const clamped = Math.max(0.02, Math.min(0.98, ratio));
            return startMs + clamped * span;
        });

        this.diffSliceSlider.updateOptions({
            range: { min: startMs, max: endMs }
        }, false);
        this.diffSliceSlider.set(values);
    }

    updateDiffSliceLabels() {
        const labelsEl = this.getEl('diff-slices-labels');
        if (labelsEl) {
            labelsEl.textContent = this.diffSliceDates.length
                ? this.diffSliceDates.map(date => this.formatDate(date)).join(' | ')
                : '';
        }

        const dateEl = this.getEl('date');
        if (dateEl) {
            if (this.diffSliceDates.length) {
                const sorted = this.diffSliceDates
                    .slice().sort((a, b) => a - b)
                    .map(date => this.formatDate(date));
                dateEl.textContent = [this.formatDate(this.startDate), ...sorted, this.formatDate(this.endDate)].join(' - ');
            } else {
                dateEl.textContent = `${this.formatDate(this.startDate)} - ${this.formatDate(this.endDate)}`;
            }
        }
    }

    getDiffSliceDates() {
        return this.diffSliceDates.slice().sort((a, b) => a - b);
    }

    // ── RU Shadow reach bands ───────────────────────────────

    /** Diff-slice period fills, in order. Shared by every control overlay that
     *  can be sliced, so the same colour means the same period on all of them. */
    static DIFF_SLICE_COLORS = ['#ff5252', '#ff9800', '#ffeb3b', '#8bc34a', '#03a9f4', '#9c27b0'];

    /** Band fills, innermost first. Same ramp as the diff slices. */
    static RU_SHADOW_COLORS = ['#ff5252', '#ff9800', '#ffeb3b', '#8bc34a', '#03a9f4'];

    static RU_SHADOW_MAX_BANDS = 5;

    ruShadowMax() {
        const raw = parseInt(this.getEl('ru-shadow-max')?.value, 10);
        return Number.isFinite(raw) && raw > 0 ? raw : 3000;
    }

    /**
     * (Re)create the multi-handle reach slider. noUiSlider cannot add or remove
     * handles in place, so adding a band destroys and rebuilds — same approach
     * as setDiffSliceCount(). The onChange callback is remembered across
     * rebuilds, which a listener attached from outside would not survive.
     */
    buildRuShadowSlider(onChange) {
        const el = this.getEl('ru-shadow-slider');
        if (!el) {
            return;
        }
        if (el.noUiSlider) {
            el.noUiSlider.destroy();
        }

        const max = this.ruShadowMax();
        this.ruShadowValues = this.ruShadowValues
            .map(v => Math.max(0, Math.min(max, v)))
            .sort((a, b) => a - b);

        noUiSlider.create(el, {
            start: this.ruShadowValues.slice(),
            // One connected segment per band: 0→h1, h1→h2, … then nothing past the last handle
            connect: [...this.ruShadowValues.map(() => true), false],
            step: 10,
            margin: 10,
            range: { min: 0, max }
        });

        el.querySelectorAll('.noUi-connect').forEach((seg, i) => {
            seg.style.background = AttackMapDashboard.RU_SHADOW_COLORS[i] || '#64748b';
        });

        this.ruShadowSlider = el.noUiSlider;
        this.ruShadowSlider.on('update', (values) => {
            this.ruShadowValues = values.map(v => parseFloat(v));
            this.updateRuShadowLabels();
        });
        if (onChange) {
            this._ruShadowOnChange = onChange;
        }
        // Redraw on release only — a 3000 km buffer must not run mid-drag
        if (this._ruShadowOnChange) {
            this.ruShadowSlider.on('change', this._ruShadowOnChange);
        }
        this.updateRuShadowLabels();
    }

    /** Colored swatches in the sidebar — the legend for the bands on the map. */
    updateRuShadowLabels() {
        const el = this.getEl('ru-shadow-labels');
        if (!el) {
            return;
        }
        el.innerHTML = this.ruShadowValues.map((value, i) => {
            const from = i === 0 ? 0 : Math.round(this.ruShadowValues[i - 1]);
            const color = AttackMapDashboard.RU_SHADOW_COLORS[i] || '#64748b';
            return `<span><span class="band-swatch" style="background:${color}"></span>${from}–${Math.round(value)} km</span>`;
        }).join('');

        const addBtn = this.getEl('ru-shadow-add');
        if (addBtn) {
            const last = this.ruShadowValues[this.ruShadowValues.length - 1] || 0;
            addBtn.disabled = this.ruShadowValues.length >= AttackMapDashboard.RU_SHADOW_MAX_BANDS || last <= 0;
        }
        const removeBtn = this.getEl('ru-shadow-remove');
        if (removeBtn) {
            removeBtn.disabled = this.ruShadowValues.length <= 1;
        }
    }

    /**
     * Add a band beyond the outermost one. Spaced so that filling all five
     * slots lands them evenly across the track — halving the remaining gap
     * each time would crowd the outer bands into a sliver at the far end.
     */
    addRuShadowBand() {
        const count = this.ruShadowValues.length;
        const last = this.ruShadowValues[count - 1] || 0;
        if (count >= AttackMapDashboard.RU_SHADOW_MAX_BANDS || last <= 0) {
            return false;
        }
        const max = this.ruShadowMax();
        const slotsLeft = AttackMapDashboard.RU_SHADOW_MAX_BANDS - count + 1;
        const next = Math.min(max, Math.round((last + (max - last) / slotsLeft) / 10) * 10);
        // margin:10 would reject a handle sitting on top of the previous one
        if (next - last < 10) {
            return false;
        }
        this.ruShadowValues.push(next);
        this.buildRuShadowSlider();
        return true;
    }

    /** Drop the outermost band. The last handle can't go — one band is the floor. */
    removeRuShadowBand() {
        if (this.ruShadowValues.length <= 1) {
            return false;
        }
        this.ruShadowValues.pop();
        this.buildRuShadowSlider();
        return true;
    }

    scheduleUpdateMap(delay = 150) {
        if (this.updateMapDebounce) {
            clearTimeout(this.updateMapDebounce);
        }
        this.updateMapDebounce = setTimeout(() => {
            this.updateMap();
        }, delay);
    }

    /**
     * Filter data by date range
     */
    filterDataByDateRange() {
        const capturedOnly = this.isChecked('captured');

        // Three callers per update cycle (updateMap, the GSUA heatmap and the
        // coverage index) each triggered a full scan of both datasets. Every
        // input to the filter is in the key, so no explicit invalidation is
        // needed — combineSourceData() assigns fresh arrays whenever the source
        // selection changes, so identity covers the data itself.
        const cacheKey = [
            this.startDate?.getTime(),
            this.endDate?.getTime(),
            capturedOnly ? 'c1' : 'c0',
            this.selectRegions.join('|')
        ].join('~');
        const cache = this._dateFilterCache;
        if (cache && cache.key === cacheKey
            && cache.directionSource === this.directionData
            && cache.locationSource === this.locationData) {
            return cache.value;
        }

        const filteredDirectionData = this.directionData.filter(item => {
            const itemDate = item._date || new Date(item.Date);
            if (capturedOnly && itemDate.getDay() !== 5) return false;
            return itemDate >= this.startDate && itemDate <= this.endDate;
        });

        const filteredLocationData = this.locationData.filter(item => {
            const itemDate = item._date || new Date(item.date);
            if (capturedOnly && itemDate.getDay() !== 5) return false;
            if (this.selectRegions.length && !this.selectRegions.includes(item.region)) return false;
            return itemDate >= this.startDate && itemDate <= this.endDate;
        });

        const value = {
            directionData: filteredDirectionData,
            locationData: filteredLocationData
        };
        this._dateFilterCache = {
            key: cacheKey,
            value,
            directionSource: this.directionData,
            locationSource: this.locationData
        };
        return value;
    }

    /**
     * Update slider values
     */
    updateSliderValues(start, end) {
        const slider = this.getEl('date-slider')?.noUiSlider;
        if (!slider) {
            return;
        }
        slider.set([start.getTime(), end.getTime()]);
    }

    /**
     * Play/pause animation
     */
    playAnimation() {
        if (this.isPlaying) {
            this.stopAnimation();
            return;
        }

        const playbackSpeed = parseInt(this.getEl('playback-speed')?.value, 10);
        this.playbackSpeed = Number.isFinite(playbackSpeed) ? playbackSpeed : this.playbackSpeed;
        this.isPlaying = true;

        const playBtn = this.getEl('play-btn');
        if (playBtn) {
            playBtn.querySelector('.icon-play').style.display = 'none';
            playBtn.querySelector('.icon-pause').style.display = '';
            playBtn.classList.add('playing');
        }

        clearTimeout(this.dateRefreshDebounce);
        this.dateRefreshDebounce = null;
        const generation = this.animationGeneration = (this.animationGeneration || 0) + 1;
        const isCurrent = () => this.isPlaying && this.animationGeneration === generation;
        const frame = async () => {
            this.animationInterval = null;
            // Let a manual refresh finish before starting a new playback frame.
            if (this.dateRefreshPromise) await this.dateRefreshPromise;
            if (!isCurrent()) return;
            const nextStart = new Date(this.startDate.getTime() + 86400000);
            const nextEnd = new Date(this.endDate.getTime() + 86400000);
            if (nextEnd > this.maxDate) {
                this.stopAnimation({ refresh: false });
                return;
            }
            this.startDate = nextStart;
            this.endDate = nextEnd;
            this.updateSliderValues(nextStart, nextEnd);
            await this.refreshDateDependentLayers();
            if (!isCurrent()) return;
            if (this.endDate >= this.maxDate) this.stopAnimation({ refresh: false });
            else this.animationInterval = setTimeout(frame, this.playbackSpeed);
        };
        this.animationInterval = setTimeout(frame, this.playbackSpeed);
    }

    /** Stop future steps; an in-flight frame may finish rendering its current date. */
    stopAnimation({ refresh = true } = {}) {
        clearTimeout(this.animationInterval);
        this.animationInterval = null;
        this.animationGeneration = (this.animationGeneration || 0) + 1;
        this.isPlaying = false;
        const playBtn = this.getEl('play-btn');
        if (playBtn) {
            playBtn.querySelector('.icon-play').style.display = '';
            playBtn.querySelector('.icon-pause').style.display = 'none';
            playBtn.classList.remove('playing');
        }
        if (refresh && !this.dateRefreshPromise) this.scheduleDateDependentRefreshes();
    }

    /** Step the date by `days` (negative = back). With Lock on the whole window moves and
     *  keeps its width; otherwise only the end date moves — the default window spans the
     *  whole data range, so shifting it would do nothing. Clamped to the data range; the
     *  slider's update handler redraws, debounced as for a drag. */
    stepDates(days) {
        if (!this.startDate || !this.endDate || !this.minDate || !this.maxDate) return;
        if (this.isPlaying) this.stopAnimation({ refresh: false });
        const target = this.endDate.getTime() + days * 86400000;
        if (this.sliderLock) {
            const width = this.endDate - this.startDate;
            const end = Math.min(this.maxDate.getTime(), Math.max(this.minDate.getTime() + width, target));
            this.updateSliderValues(new Date(end - width), new Date(end));
        } else {
            const end = Math.min(this.maxDate.getTime(), Math.max(this.startDate.getTime(), target));
            this.updateSliderValues(this.startDate, new Date(end));
        }
    }

    /**
     * Copy frontline functionality
     */
    copyFront() {
        if (this.isChecked('copy-btn')) {
            this.copiedFrontline = this.cachedFrontline;
        } else {
            this.copiedFrontline = [];
        }
    }

    /**
     * Update map markers and display
     */
    updateMap() {
        // Clear both marker layers
        this.markers.clearLayers();
        this.ungroupedMarkers.clearLayers();

        const filteredData = this.filterDataByDateRange();
        const stats = this.calculateAttackStatistics(filteredData.directionData);
        this.updateStatistics(stats);

        // Add location markers with optional grouping by settlement and source
        const heatmapMode = this.markerDisplayMode() === 'heatmap';
        if (heatmapMode) {
            // Density surface instead of pins; region chips are added below and
            // still need this.markers on the map
            this.map.removeLayer(this.ungroupedMarkers);
            if (!this.map.hasLayer(this.markers)) {
                this.map.addLayer(this.markers);
            }
        } else if (!this.isChecked('hide-markers')) {
            const groupMarkers = this.getEl('group-markers')?.checked !== false;

            if (groupMarkers) {
                // GROUPED MODE: Use cluster group with our custom grouping
                this.map.removeLayer(this.ungroupedMarkers);
                if (!this.map.hasLayer(this.markers)) {
                    this.map.addLayer(this.markers);
                }

                // Group markers by location (coordinates), settlement name, and source
                const markerGroups = {};

                filteredData.locationData.forEach(item => {
                    if (!(parseFloat(item.Lat) && parseFloat(item.Lon))) {
                        return;
                    }

                    // Create a unique key based on coordinates, settlement name, and source
                    const locationKey = `${parseFloat(item.Lat).toFixed(4)}_${parseFloat(item.Lon).toFixed(4)}`;
                    const settlementName = item.location || item.settlement || 'Unknown';
                    const source = item.source || 'unknown';
                    const groupKey = source === 'gsua'
                        ? `${locationKey}_${source}`
                        : `${locationKey}_${settlementName}_${source}`;

                    if (!markerGroups[groupKey]) {
                        markerGroups[groupKey] = {
                            lat: parseFloat(item.Lat),
                            lon: parseFloat(item.Lon),
                            settlement: settlementName,
                            settlements: new Set(),
                            region: item.region,
                            source: source,
                            dates: [],
                            count: 0
                        };
                    }

                    markerGroups[groupKey].settlements.add(settlementName);
                    markerGroups[groupKey].dates.push(new Date(item.date));
                    markerGroups[groupKey].count++;
                });

                // Create a single marker for each grouped location-source combination
                Object.values(markerGroups).forEach(group => {
                    const regionAttacks = stats.regions[group.region] || 0;
                    const markerColor = this.getMarkerColor(group.source);
                    const coloredIcon = this.createColoredMarkerIcon(markerColor, group.count);

                    // Sort dates to get first and last
                    group.dates.sort((a, b) => a - b);
                    const firstDate = group.dates[0];
                    const lastDate = group.dates[group.dates.length - 1];

                    // Create popup content with aggregated information
                    let popupContent = `<div style="min-width: 200px;">`;
                    if (group.source === 'gsua' && group.settlements.size > 1) {
                        const names = Array.from(group.settlements);
                        const preview = names.slice(0, 5).join(', ');
                        const suffix = names.length > 5 ? ` +${names.length - 5} more` : '';
                        popupContent += `<strong>${preview}${suffix}</strong><br>`;
                    } else {
                        popupContent += `<strong>${group.settlement}</strong><br>`;
                    }
                    popupContent += `Region: ${group.region}<br>`;
                    popupContent += `Source: ${group.source.toUpperCase()}<br>`;
                    popupContent += `<strong>Incidents: ${group.count}</strong><br>`;

                    if (group.count === 1) {
                        popupContent += `Date: ${this.formatDate(firstDate)}<br>`;
                    } else {
                        popupContent += `First: ${this.formatDate(firstDate)}<br>`;
                        popupContent += `Last: ${this.formatDate(lastDate)}<br>`;

                        // Calculate days span
                        const daysDiff = Math.round((lastDate - firstDate) / (1000 * 60 * 60 * 24));
                        if (daysDiff > 0) {
                            popupContent += `Period: ${daysDiff} day${daysDiff !== 1 ? 's' : ''}<br>`;
                        }

                        // Add expandable list of all dates if there are multiple incidents
                        if (group.count <= 10) {
                            // Show all dates for small counts
                            popupContent += `<details style="margin-top: 5px;">`;
                            popupContent += `<summary style="cursor: pointer; color: #3388ff;">Show all dates (${group.count})</summary>`;
                            popupContent += `<div style="margin-top: 5px; margin-left: 10px;">`;
                            group.dates.forEach((date, idx) => {
                                popupContent += `${idx + 1}. ${this.formatDate(date)}<br>`;
                            });
                            popupContent += `</div></details>`;
                        } else {
                            // Show frequency summary for large counts
                            const dateCounts = {};
                            group.dates.forEach(date => {
                                const dateStr = this.formatDate(date);
                                dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
                            });
                            popupContent += `<details style="margin-top: 5px;">`;
                            popupContent += `<summary style="cursor: pointer; color: #3388ff;">Show date frequency (${group.count} total)</summary>`;
                            popupContent += `<div style="margin-top: 5px; margin-left: 10px; max-height: 150px; overflow-y: auto;">`;
                            Object.entries(dateCounts).sort().forEach(([dateStr, count]) => {
                                popupContent += `${dateStr}: ${count}×<br>`;
                            });
                            popupContent += `</div></details>`;
                        }
                    }

                    popupContent += `Region attacks: ${regionAttacks}<br>`;
                    popupContent += `<small style="color: #666;">Coords: ${group.lat.toFixed(4)}, ${group.lon.toFixed(4)}</small>`;

                    // Add Edit Location button
                    const markerId = `marker_${group.settlement}_${group.lat}_${group.lon}`.replace(/[^a-zA-Z0-9_]/g, '_');
                    popupContent += `
                        <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid #ddd;">
                            <button
                                onclick="window.markerAdjuster && window.markerAdjuster.showSettlementPicker('${markerId}', ${group.lat}, ${group.lon})"
                                style="background-color: #5cb85c; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; font-size: 12px; width: 100%;"
                            >
                                Edit Location
                            </button>
                        </div>
                    `;
                    popupContent += `</div>`;

                    const marker = L.marker([group.lat, group.lon], { icon: coloredIcon })
                        .bindPopup(popupContent);

                    this.markers.addLayer(marker);
                });
            } else {
                // UNGROUPED MODE: Create individual markers without any clustering
                this.map.removeLayer(this.markers);
                if (!this.map.hasLayer(this.ungroupedMarkers)) {
                    this.map.addLayer(this.ungroupedMarkers);
                }

                // Add each marker individually to the ungrouped layer
                filteredData.locationData.forEach(item => {
                    if (!(parseFloat(item.Lat) && parseFloat(item.Lon))) {
                        return;
                    }

                    const regionAttacks = stats.regions[item.region] || 0;
                    const markerColor = this.getMarkerColor(item.source);
                    const coloredIcon = this.createColoredMarkerIcon(markerColor);

                    const markerId = `marker_${item.location || item.settlement}_${item.Lat}_${item.Lon}`.replace(/[^a-zA-Z0-9_]/g, '_');
                    const popupContent = `
                        <div>
                            <strong>${item.location || item.settlement}</strong><br>
                            Region: ${item.region}<br>
                            Date: ${this.formatDate(item.date)}<br>
                            Source: ${item.source ? item.source.toUpperCase() : 'Unknown'}<br>
                            Region attacks: ${regionAttacks}
                            <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid #ddd;">
                                <button
                                    onclick="window.markerAdjuster && window.markerAdjuster.showSettlementPicker('${markerId}', ${item.Lat}, ${item.Lon})"
                                    style="background-color: #5cb85c; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; font-size: 12px; width: 100%;"
                                >
                                    Edit Location
                                </button>
                            </div>
                        </div>
                    `;

                    const marker = L.marker([item.Lat, item.Lon], { icon: coloredIcon })
                        .bindPopup(popupContent);

                    // Add to ungrouped layer (no clustering)
                    this.ungroupedMarkers.addLayer(marker);
                });
            }
        } else {
            // When markers are hidden, ensure both layers are removed
            this.map.removeLayer(this.markers);
            this.map.removeLayer(this.ungroupedMarkers);
        }

        this.renderGsuaHeatmap();

        // Handle GSUA heatmap layer
        if (this.heatmapLayer) {
            this.map.removeLayer(this.heatmapLayer);
        }

        if (this.isChecked('source-gsua-heatmap')) {
            // Build heatmap data from GSUA markers using group.count as intensity
            const heatmapData = [];
            const gsuaGroups = {};

            filteredData.locationData.forEach(item => {
                if (!(parseFloat(item.Lat) && parseFloat(item.Lon))) {
                    return;
                }
                if (item.source !== 'gsua') {
                    return;
                }

                const locationKey = `${parseFloat(item.Lat).toFixed(4)}_${parseFloat(item.Lon).toFixed(4)}`;
                const groupKey = `${locationKey}_gsua`;

                if (!gsuaGroups[groupKey]) {
                    gsuaGroups[groupKey] = {
                        lat: parseFloat(item.Lat),
                        lon: parseFloat(item.Lon),
                        count: 0
                    };
                }
                gsuaGroups[groupKey].count++;
            });

            // Convert to heatmap format [lat, lng, intensity]
            Object.values(gsuaGroups).forEach(group => {
                heatmapData.push([group.lat, group.lon, group.count]);
            });

            if (heatmapData.length > 0) {
                // Find max count for normalization
                const maxCount = Math.max(...heatmapData.map(d => d[2]));
                this.heatmapLayer = L.heatLayer(heatmapData, {
                    radius: 35,
                    blur: 25,
                    maxZoom: 10,
                    max: maxCount,
                    gradient: {
                        0.2: 'blue',
                        0.4: 'cyan',
                        0.6: 'lime',
                        0.8: 'yellow',
                        1.0: 'red'
                    }
                }).addTo(this.map);
            }
        }

        if (!Object.entries(this.directionBorders).length && filteredData.locationData.length && this.deepLayer.toGeoJSON().features.length) {
            const boundary = this.deepLayer.toGeoJSON().features.reduce((a, b) => turf.union(a, b));
            const allPoints = uniquePoints(turf.featureCollection(
                filteredData.locationData.filter(item => (parseFloat(item.Lat) && parseFloat(item.Lon))).map((item) =>
                    turf.point([parseFloat(item.Lon), parseFloat(item.Lat)], { direction: item.region })
                )
            ));

            function uniquePoints(points) {
                const seen = new Set();
                return turf.featureCollection(
                    points.features.filter(pt => {
                        const key = pt.geometry.coordinates.join(',');
                        if (seen.has(key)) return false;
                        seen.add(key);
                        return true;
                    })
                );
            }

            const voronoiPolygons = turf.voronoi(allPoints, { bbox: turf.bbox(boundary) });

            const cellsByDirection = {};
            voronoiPolygons.features.forEach(cell => {
                const dir = cell.properties?.direction;
                if (!dir) {
                    // Find which point is within the cell to get direction
                    const centroid = turf.centroid(cell);
                    const point = allPoints.features.find(pt =>
                        turf.booleanPointInPolygon(pt, cell)
                    );
                    if (point) cell.properties = point.properties;
                }
                const direction = cell.properties?.direction;
                if (direction) {
                    cellsByDirection[direction] = cellsByDirection[direction] || [];
                    cellsByDirection[direction].push(cell);
                }
            });
            for (const dir in cellsByDirection) {
                const unioned = cellsByDirection[dir].reduce((acc, cell) => {
                    try {
                        return turf.intersect(acc ? turf.union(acc, cell) : cell, boundary);
                    } catch (e) {
                        console.log(e);
                    }
                }, null);
                this.directionBorders[dir] = unioned;
            }

            // 9. Add results to the map
            // const that = this;
            // Object.entries(this.directionBorders).forEach(([dir, polygon]) => {
            // L.geoJSON(polygon, {
            //     style: {
            //         color: that.getDirectionColor(dir),
            //     weight: 2,
            //     fillOpacity: 0.2
            //     }
            // }).addTo(this.featureLayer).bindTooltip(dir);
            // });

        }


        // Add region attack labels
        if (this.isChecked('show-regions') || this.isChecked('source-gsua-direction')) {
            this.addRegionLabels(stats, filteredData);
        }

        // Handle frontline display
        if (this.isChecked('show-line')) {
            this.calculateAndDisplayFrontline(filteredData.locationData, stats.regions);
        } else {
            this.clearFrontline();
        }

        // Adjust map view
        if (!this.isChecked('snap-regions') && filteredData.locationData.length > 0) {
            const bounds = this.markers.getBounds();
            bounds.isValid() && this.map.fitBounds(bounds, { padding: [50, 50] });
        }
    }

    /**
     * Add region attack labels to map
     */
    addRegionLabels(stats, filteredData) {
        // Coverage index puts its own chip on every region centroid — the two
        // label sets would sit on top of each other.
        if (this.isChecked('event-coverage')) return;

        // When diff slices are active, compare the most recent slice against the
        // average of the previous slices, per region.
        const sliceCompare = this.getRegionSliceComparison();
        const dataSize = filteredData.directionData.length;

        Object.keys(this.regionCoordinates).forEach(region => {
            if (this.isChecked('snap-regions') && this.selectRegions.length && !this.selectRegions.includes(region)) return;

            const recent = sliceCompare ? (sliceCompare.recent[region] || 0) : stats.regions[region];
            const previousAvg = sliceCompare ? (sliceCompare.previousAvg[region] || 0) : null;

            if (recent === undefined || (recent <= 0 && !(previousAvg > 0))) return;

            const coordinates = this.regionCoordinates[region];
            const ratio = dataSize ? recent / dataSize : 0;
            // Scale font with attack intensity but keep it readable.
            const fontSize = Math.round(14 + Math.min(ratio * 40, 9));
            const color = this.getAttackColor(ratio);

            let inner = `${recent}`;
            let subLen = 0;
            if (sliceCompare) {
                // Fewer attacks than the previous average = improved (green).
                const improved = recent < previousAvg;
                const trendColor = improved ? '#2ecc71' : '#e74c3c';
                const prevText = `${Math.round(previousAvg)}`;
                inner += `<sub style="color:${trendColor}; font-size:0.62em; margin-left:1px;">${prevText}</sub>`;
                subLen = prevText.length;
            }

            // Size the box to fit the text so the background always contains it.
            const charCount = `${recent}`.length + subLen * 0.62;
            const w = Math.max(30, Math.round(charCount * fontSize * 0.62) + 16);
            const h = fontSize + 12;

            const attackIcon = L.divIcon({
                className: `attack-label border-${color}`,
                html: `<div style="font-size:${fontSize}px; line-height:1;">${inner}</div>`,
                iconSize: [w, h],
                iconAnchor: [w / 2, h / 2]
            });

            const marker = L.marker(coordinates, { icon: attackIcon });
            this.markers.addLayer(marker);
        });
    }

    /**
     * Build per-region attack stats for the most recent diff slice vs. the
     * average of the previous slices. Returns null when diff slices are inactive.
     */
    getRegionSliceComparison() {
        if (!this.diffSliceCount || !this.diffSliceDates.length) return null;

        const boundaries = [this.startDate, ...this.getDiffSliceDates(), this.endDate];
        const sliceRegions = [];
        for (let i = 0; i < boundaries.length - 1; i++) {
            const start = boundaries[i];
            const end = boundaries[i + 1];
            const isLast = i === boundaries.length - 2;
            const data = this.directionData.filter(item => {
                const d = item._date || new Date(item.Date);
                return d >= start && (isLast ? d <= end : d < end);
            });
            sliceRegions.push(this.calculateAttackStatistics(data).regions);
        }

        const recent = sliceRegions[sliceRegions.length - 1];
        const previous = sliceRegions.slice(0, -1);
        if (!previous.length) return null;

        const previousAvg = {};
        Object.keys(this.regionCoordinates).forEach(region => {
            const sum = previous.reduce((acc, r) => acc + (r[region] || 0), 0);
            previousAvg[region] = sum / previous.length;
        });

        return { recent, previousAvg };
    }

    /**
     * Calculate attack statistics
     */
    calculateAttackStatistics(data) {
        let totalAttacks = 0;
        let totalLosses = 0;
        const regions = {};

        const regionNames = [
            'Kharkiv', 'Kupiansk', 'Lyman', 'Siversk', 'Kramatorsk',
            'Toretsk', 'Pokrovsk', 'Novopavlivka', 'Gulyaipole',
            'Orikhiv', 'Prydniprovske', 'Kursk', 'Undefined',
            "Восток", "Днепр", "Запад", "Юг", "Центр", "Север"
        ];

        regionNames.forEach(region => {
            regions[region] = 0;
        });

        data.forEach(item => {
            totalAttacks += parseInt(item['Total Attacks'] || 0);
            totalLosses += parseInt(item['Losses'] || 0);

            regionNames.forEach(region => {
                if (item[region]) {
                    regions[region] += parseInt(item[region] || 0);
                }
            });
        });

        return {
            total: totalAttacks,
            losses: totalLosses,
            regions: regions
        };
    }

    /**
     * Update statistics display
     */
    updateStatistics(stats) {
        this.setText('total-attacks', stats.total);
        this.setText('total-losses', (stats.losses || 0).toLocaleString());

        const regionStatsList = this.getEl('region-stats');
        if (!regionStatsList) {
            return;
        }
        regionStatsList.innerHTML = '';

        const sortedRegions = Object.entries(stats.regions)
            .sort((a, b) => b[1] - a[1])
            .filter(region => region[1] > 0);

        sortedRegions.forEach(([region, count]) => {
            const listItem = document.createElement('li');
            listItem.innerHTML = `${region}: <span class="region-count">${count}</span>`;
            listItem.addEventListener('click', () => {
                if (this.selectRegions.includes(region)) {
                    this.selectRegions.splice(this.selectRegions.indexOf(region), 1);
                } else {
                    this.selectRegions.push(region);
                }
                this.regionSelectionVersion += 1;
                this.updateMap();
            });
            regionStatsList.appendChild(listItem);
        });

        if (sortedRegions.length === 0) {
            this.setHTML('region-stats', '<li>No attacks in selected period</li>');
        }
    }

    /**
     * Render casualties density visualization
     */
    renderCasualtiesDensity() {
        // Clear existing casualties layer
        if (this.casualtiesLayer) {
            this.casualtiesLayer.clearLayers();
        } else {
            this.casualtiesLayer = L.layerGroup().addTo(this.map);
        }

        // Check if we have highlighted area (diff-area polygons)
        if (!this.featureLayer) {
            console.warn('No feature layer found for casualties density');
            return;
        }

        // Check if diff-slices are enabled
        const sliceDates = this.getDiffSliceDates();
        const hasSlices = sliceDates.length > 0;

        if (hasSlices) {
            // Render casualties for each time slice
            this.renderCasualtiesDensityWithSlices(sliceDates);
        } else {
            // Render casualties for entire period (original behavior)
            this.renderCasualtiesDensitySimple();
        }
    }

    /**
     * Render casualties density for sliced time periods
     */
    renderCasualtiesDensityWithSlices(sliceDates) {
        // Define slice colors matching the diff-slices colors
        const sliceColors = ['#ff5252', '#ff9800', '#ffeb3b', '#8bc34a', '#03a9f4', '#9c27b0'];
        const allDates = [this.startDate, ...sliceDates, this.endDate];

        console.log(`Rendering casualties density for ${allDates.length - 1} time slices`);

        let totalPointsGenerated = 0;

        // Process each time slice
        for (let sliceIndex = 0; sliceIndex < allDates.length - 1; sliceIndex++) {
            const sliceStartDate = allDates[sliceIndex];
            const sliceEndDate = allDates[sliceIndex + 1];
            const sliceColor = sliceColors[sliceIndex % sliceColors.length];

            // Get polygons for this slice from featureLayer
            const slicePolygons = [];
            this.featureLayer._map.eachLayer(layer => {
                if (layer.options && layer.options.fillColor === sliceColor && layer.feature) {
                    slicePolygons.push(layer.feature);
                }
            });

            if (slicePolygons.length === 0) {
                console.log(`  Slice ${sliceIndex}: No polygons found for color ${sliceColor}`);
                continue;
            }

            // Merge polygons for this slice
            let mergedSlicePolygon = null;
            slicePolygons.forEach(feature => {
                const poly = turf.feature(feature.geometry);
                if (!mergedSlicePolygon) {
                    mergedSlicePolygon = poly;
                } else {
                    try {
                        mergedSlicePolygon = turf.union(mergedSlicePolygon, poly);
                    } catch (err) {
                        console.warn(`Could not merge slice ${sliceIndex} polygon`);
                    }
                }
            });

            if (!mergedSlicePolygon) {
                console.log(`  Slice ${sliceIndex}: Could not create merged polygon`);
                continue;
            }

            // Get losses and attacks for this time slice
            const sliceData = this.sourceData.gsua.direction.filter(item => {
                const itemDate = item._date || new Date(item.Date);
                return itemDate >= sliceStartDate && itemDate < sliceEndDate;
            });

            const sliceStats = this.calculateAttackStatistics(sliceData);
            const sliceLosses = sliceStats.losses || 0;
            const sliceAttacks = sliceStats.total || 0;

            if (sliceLosses === 0 || sliceAttacks === 0) {
                console.log(`  Slice ${sliceIndex}: No losses/attacks data`);
                continue;
            }

            const casualtiesPerAttack = sliceLosses / sliceAttacks;
            console.log(`  Slice ${sliceIndex} (${this.formatDate(sliceStartDate)} - ${this.formatDate(sliceEndDate)}): ${sliceLosses.toLocaleString()} losses / ${sliceAttacks} attacks`);

            // Render casualties for this slice
            const slicePoints = this.renderCasualtiesForPolygon(
                mergedSlicePolygon,
                sliceStats,
                casualtiesPerAttack,
                sliceColor
            );

            totalPointsGenerated += slicePoints;
        }

        console.log(`✓ Casualties density rendered: ${totalPointsGenerated} markers across ${allDates.length - 1} time slices`);
    }

    /**
     * Render casualties density for simple (non-sliced) mode
     */
    renderCasualtiesDensitySimple() {
        // Get all gains polygons (red color)
        const gainsPolygons = [];
        this.featureLayer._map.eachLayer(layer => {
            if (layer.options && layer.options.fillColor === 'red' && layer.feature) {
                gainsPolygons.push(layer.feature);
            }
        });

        if (gainsPolygons.length === 0) {
            console.log('No highlighted gains area found for casualties density');
            return;
        }

        // Merge all gains polygons into one
        let mergedGainsPolygon = null;
        gainsPolygons.forEach(feature => {
            const poly = turf.feature(feature.geometry);
            if (!mergedGainsPolygon) {
                mergedGainsPolygon = poly;
            } else {
                try {
                    mergedGainsPolygon = turf.union(mergedGainsPolygon, poly);
                } catch (err) {
                    console.warn('Could not merge gains polygon for casualties density');
                }
            }
        });

        if (!mergedGainsPolygon) {
            console.warn('Could not create merged gains polygon for casualties density');
            return;
        }

        // Get losses and attacks for the selected date range
        const filteredData = this.sourceData.gsua.direction.filter(item => {
            const itemDate = item._date || new Date(item.Date);
            return itemDate >= this.startDate && itemDate <= this.endDate;
        });

        const stats = this.calculateAttackStatistics(filteredData);
        const totalLosses = stats.losses || 0;
        const totalAttacks = stats.total || 0;

        if (totalLosses === 0 || totalAttacks === 0) {
            console.log('No losses/attacks data available for casualties density');
            return;
        }

        const casualtiesPerAttack = totalLosses / totalAttacks;
        console.log(`Casualties density: ${totalLosses.toLocaleString()} losses / ${totalAttacks} attacks = ${casualtiesPerAttack.toFixed(2)} per attack`);

        // Render casualties with default dark color
        const totalPoints = this.renderCasualtiesForPolygon(
            mergedGainsPolygon,
            stats,
            casualtiesPerAttack,
            null // Use default dark/gray colors
        );

        console.log(`✓ Casualties density rendered: ${totalPoints} markers`);
    }

    /**
     * Helper function to render casualties for a specific polygon area
     */
    renderCasualtiesForPolygon(mergedPolygon, stats, casualtiesPerAttack, sliceColor) {
        // Filter regions by selection
        const regionsToRender = Object.entries(stats.regions).filter(([region, attacks]) => {
            if (attacks === 0) return false;
            if (this.selectRegions.length === 0) return true; // Show all if none selected
            return this.selectRegions.includes(region);
        });

        if (regionsToRender.length === 0) {
            return 0;
        }

        let totalPointsGenerated = 0;
        const maxPointsPerRegion = 20000; // Limit per region for performance

        // Render casualties proportional to attacks in each region
        regionsToRender.forEach(([region, attackCount]) => {
            // Get region polygon from regionPolygons
            const coordinatesString = this.regionPolygons[region];
            if (!coordinatesString) {
                console.warn(`No polygon found for region: ${region}`);
                return;
            }

            // Parse coordinates and create Turf polygon
            const coordinates = JSON.parse(coordinatesString);
            const regionPolygon = turf.polygon(coordinates);

            // Intersect region polygon with merged polygon
            let intersectionPolygon = null;
            try {
                intersectionPolygon = turf.intersect(regionPolygon, mergedPolygon);
            } catch (err) {
                return;
            }

            if (!intersectionPolygon) {
                return;
            }

            // Calculate casualties for this region (proportional to attacks)
            const regionCasualties = Math.round(attackCount * casualtiesPerAttack);
            const pointsToGenerate = Math.min(regionCasualties, maxPointsPerRegion);

            if (pointsToGenerate === 0) return;

            // Get bounding box for efficient random point generation
            const bbox = turf.bbox(intersectionPolygon);

            // Generate random points within the intersection
            const points = [];
            let attempts = 0;
            const maxAttempts = pointsToGenerate * 20; // Prevent infinite loops

            while (points.length < pointsToGenerate && attempts < maxAttempts) {
                attempts++;

                // Generate random point within bounding box
                const randomLng = bbox[0] + Math.random() * (bbox[2] - bbox[0]);
                const randomLat = bbox[1] + Math.random() * (bbox[3] - bbox[1]);
                const point = turf.point([randomLng, randomLat]);

                // Check if point is within the intersection polygon
                try {
                    if (turf.booleanPointInPolygon(point, intersectionPolygon)) {
                        points.push([randomLat, randomLng]);
                    }
                } catch (err) {
                    // Skip invalid points
                }
            }

            // Render points
            points.forEach(([lat, lng]) => {
                let fillColor, color;

                const wia = (Math.random() > 0.4);
                fillColor = wia ? '#a8a8a8' : '#000000';
                color = wia ? '#a8a8a8' : '#000000';
                // if (sliceColor) {
                //     // Use slice color (with slight transparency)
                //     fillColor = sliceColor;
                //     color = sliceColor;
                // } else {
                //     // Use original dark/gray coloring based on casualty type
                //     const wia = (Math.random() > 0.4);
                //     fillColor = wia ? '#a8a8a8' : '#000000';
                //     color = wia ? '#a8a8a8' : '#000000';
                // }

                L.circleMarker([lat, lng], {
                    radius: 1.5,
                    fillColor: fillColor,
                    color: color,
                    weight: 1,
                    opacity: 0.7,
                    fillOpacity: 0.7
                }).addTo(this.casualtiesLayer);
            });

            totalPointsGenerated += points.length;
        });

        return totalPointsGenerated;
    }

    /**
     * Render losses (casualties) for the current diff-highlight area
     * @param {number} casualtiesPerKm2 - Number of casualties per square kilometer
     */
    renderLossesForDiffArea(casualtiesPerKm2) {
        console.log(`Rendering losses for diff area at ${casualtiesPerKm2} casualties/km²...`);

        // Initialize or clear losses layer
        if (this.lossesLayer) {
            this.lossesLayer.clearLayers();
        } else {
            this.lossesLayer = L.layerGroup().addTo(this.map);
        }

        // Get the highlighted difference polygons from featureLayer._map
        if (!this.featureLayer || !this.featureLayer._map) {
            console.warn('No feature layer or map found for losses rendering');
            return;
        }

        // Collect all diff-highlight polygons (red fill color)
        const diffPolygons = [];
        this.featureLayer._map.eachLayer(layer => {
            if (layer.options && layer.options.fillColor === 'red' && layer.feature) {
                diffPolygons.push(layer.feature);
            }
        });

        if (diffPolygons.length === 0) {
            console.warn('No diff-highlight features found (red polygons)');
            return;
        }

        console.log(`Found ${diffPolygons.length} diff-highlight polygon(s)`);

        let totalPoints = 0;

        // Process each feature in the diff-highlight area
        diffPolygons.forEach(feature => {
            try {
                // Calculate area of this feature in km²
                const areaM2 = turf.area(feature);
                const areaKm2 = areaM2 / 1_000_000;

                // Calculate number of casualties for this polygon
                const casualties = Math.round(areaKm2 * casualtiesPerKm2 / 10);

                if (casualties === 0) return;

                // Limit points per polygon for performance
                const pointsToGenerate = Math.min(casualties, 1000000);

                // Get bounding box
                const bbox = turf.bbox(feature);

                // Generate random points within the polygon
                const points = [];
                let attempts = 0;
                const maxAttempts = pointsToGenerate * 20;

                while (points.length < pointsToGenerate && attempts < maxAttempts) {
                    attempts++;

                    // Generate random point within bounding box
                    const randomLng = bbox[0] + Math.random() * (bbox[2] - bbox[0]);
                    const randomLat = bbox[1] + Math.random() * (bbox[3] - bbox[1]);
                    const point = turf.point([randomLng, randomLat]);

                    // Check if point is within the polygon
                    try {
                        if (turf.booleanPointInPolygon(point, feature)) {
                            points.push([randomLat, randomLng]);
                        }
                    } catch (err) {
                        // Skip invalid points
                    }
                }

                // Render points
                points.forEach(([lat, lng]) => {
                    // 60% wounded (gray), 40% killed (black)
                    // const wia = (Math.random() > 0.4);
                    // const fillColor = wia ? '#a8a8a8' : '#000000';
                    // const color = wia ? '#a8a8a8' : '#000000';

                    L.circleMarker([lat, lng], {
                        radius: 0.5,
                        fillColor: '#000000',
                        color: '#000000',
                        weight: 1,
                        opacity: 0.1,
                        fillOpacity: 0.7
                    }).addTo(this.lossesLayer);
                });

                totalPoints += points.length;

            } catch (err) {
                console.warn('Error processing feature for losses:', err);
            }
        });

        console.log(`✓ Losses rendered: ${totalPoints} markers (${casualtiesPerKm2}/km²)`);
    }

    /**
     * Calculate distance between two points in km
     */
    getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Convert degrees to radians
     */
    deg2rad(deg) {
        return deg * (Math.PI / 180);
    }

    /**
     * Position cluster based on weighted average
     */
    positionCluster(cluster) {
        let totalWeight = 0;
        let weightedLat = 0;
        let weightedLng = 0;
        let regionNames = new Set();
        let locationNames = [];

        cluster.forEach(location => {
            const weight = location.weight;
            totalWeight += weight;
            weightedLat += location.latlng[0] * weight;
            weightedLng += location.latlng[1] * weight;
            regionNames.add(location.region);
            locationNames.push(location.name);
        });

        const avgLat = weightedLat / totalWeight;
        const avgLng = weightedLng / totalWeight;

        return {
            latlng: [avgLat, avgLng],
            weight: totalWeight,
            regions: Array.from(regionNames),
            locations: cluster,
            originalPoints: cluster.map(loc => loc.latlng)
        };
    }

    /**
     * Calculate edges using MST algorithm
     */
    calculateEdges(clusterCenters) {
        clusterCenters.sort((a, b) => a.latlng[1] - b.latlng[1]);

        const edges = [];
        for (let i = 0; i < clusterCenters.length; i++) {
            for (let j = i + 1; j < clusterCenters.length; j++) {
                const distance = this.getDistanceFromLatLonInKm(
                    clusterCenters[i].latlng[0], clusterCenters[i].latlng[1],
                    clusterCenters[j].latlng[0], clusterCenters[j].latlng[1]
                );

                edges.push({
                    from: i,
                    to: j,
                    distance: distance
                });
            }
        }

        edges.sort((a, b) => a.distance - b.distance);

        const mstEdges = [];
        const sets = clusterCenters.map((_, i) => new Set([i]));

        edges.forEach(edge => {
            const fromSet = sets.findIndex(set => set.has(edge.from));
            const toSet = sets.findIndex(set => set.has(edge.to));

            if (fromSet !== toSet) {
                mstEdges.push(edge);

                const mergedSet = new Set([...sets[fromSet], ...sets[toSet]]);
                sets.splice(Math.max(fromSet, toSet), 1);
                sets.splice(Math.min(fromSet, toSet), 1);
                sets.push(mergedSet);
            }
        });

        const mpt = [...mstEdges.map(el => [el.to, el.from]), ...mstEdges.map(el => [el.from, el.to])].reduce((acc, v) => {
            if (!acc.hasOwnProperty(v[0])) {
                acc[v[0]] = [v[1]];
            } else {
                acc[v[0]].push(v[1]);
            }
            return acc;
        }, {});

        const cmpt = Object.entries(mpt).filter(i => i[1].length > 2);
        if (cmpt.length) {
            let circutBreak = false;
            cmpt.forEach(el => {
                el[1].filter(i => mpt[i].length < 2).forEach(i => {
                    clusterCenters[el[0]].locations = [...clusterCenters[el[0]].locations, ...clusterCenters[i].locations];
                    clusterCenters[el[0]] = this.positionCluster(clusterCenters[el[0]].locations);
                    delete clusterCenters[i];
                    circutBreak = true;
                });
            });
            return circutBreak ? this.calculateEdges(clusterCenters.filter(Boolean)) : { mstEdges, clusterCenters };
        } else {
            return { mstEdges, clusterCenters };
        }
    }

    /**
     * Clear frontline display
     */
    clearFrontline() {
        this.frontlineLayer.clearLayers();
        this.clusterLayer.clearLayers();
    }

    /**
     * Calculate and display frontline
     */
    calculateAndDisplayFrontline(locationData, region) {
        this.clearFrontline();

        const activeLocations = locationData.filter(location => location.Lat && location.Lon).map(location => ({
            latlng: [parseFloat(location.Lat), parseFloat(location.Lon)],
            weight: 1,
            region: location.region,
            name: location.location
        }));

        if (activeLocations.length < 3) {
            alert('Not enough data points to calculate frontline (minimum 3 required)');
            return;
        }

        const clusterRadiusKm = parseFloat(this.getEl('clusterRadius')?.value);
        const clusters = [];
        const processedLocations = new Set();

        activeLocations.forEach((location, index) => {
            if (processedLocations.has(index)) return;

            const cluster = [location];
            processedLocations.add(index);

            activeLocations.forEach((otherLocation, otherIndex) => {
                if (processedLocations.has(otherIndex)) return;

                const distance = this.getDistanceFromLatLonInKm(
                    location.latlng[0], location.latlng[1],
                    otherLocation.latlng[0], otherLocation.latlng[1]
                );

                if (distance <= clusterRadiusKm) {
                    processedLocations.add(otherIndex);
                }
                if (distance <= clusterRadiusKm * 2) {
                    cluster.push(otherLocation);
                }
            });

            clusters.push(cluster);
        });

        const clusterCentersT = clusters.map(cluster => this.positionCluster(cluster));

        // Merge close clusters
        for (let i = 0; i < clusterCentersT.length; i++) {
            for (let j = i + 1; j < clusterCentersT.length; j++) {
                if (clusterCentersT[i] === undefined || clusterCentersT[j] === undefined) continue;
                const distance = this.getDistanceFromLatLonInKm(
                    clusterCentersT[i].latlng[0], clusterCentersT[i].latlng[1],
                    clusterCentersT[j].latlng[0], clusterCentersT[j].latlng[1]
                );
                if (distance <= clusterRadiusKm * 0.75) {
                    if (clusterCentersT[i].weight >= clusterCentersT[j].weight) {
                        clusterCentersT[i].locations = [...clusterCentersT[i].locations, ...clusterCentersT[j].locations];
                        clusterCentersT[i] = this.positionCluster(clusterCentersT[i].locations);
                        delete clusterCentersT[j];
                    } else {
                        clusterCentersT[j].locations = [...clusterCentersT[i].locations, ...clusterCentersT[j].locations];
                        clusterCentersT[j] = this.positionCluster(clusterCentersT[j].locations);
                        delete clusterCentersT[i];
                    }
                }
            }
        }

        const { mstEdges, clusterCenters } = this.calculateEdges(clusterCentersT.filter(Boolean));

        // Visualize clusters
        clusterCenters.forEach(center => {
            const clusterMarker = L.circleMarker(center.latlng, {
                radius: 8,
                fillColor: '#3388ff',
                color: '#000',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.8
            }).addTo(this.clusterLayer);

            clusterMarker.bindPopup(`
                <strong>Cluster Center</strong><br>
                Regions: ${center.regions.join(', ')}<br>
                Total Weight: ${center.weight}
            `);
        });

        this.cachedFrontline = [mstEdges, clusterCenters];

        // Draw frontline
        mstEdges.forEach(edge => {
            const from = clusterCenters[edge.from].latlng;
            const to = clusterCenters[edge.to].latlng;

            L.polyline([from, to], {
                color: 'red',
                weight: 4,
                opacity: 0.8
            }).addTo(this.frontlineLayer);
        });

        // Draw copied frontline if exists
        if (this.copiedFrontline.length) {
            this.copiedFrontline[0].forEach(edge => {
                const from = this.copiedFrontline[1][edge.from].latlng;
                const to = this.copiedFrontline[1][edge.to].latlng;

                L.polyline([from, to], {
                    color: 'red',
                    weight: 4,
                    opacity: 0.8,
                    dashArray: '10'
                }).addTo(this.frontlineLayer);
            });
        }
    }

    /**
     * Load and process data
     */
    loadData() {
        if (!this.directionData.length || !this.locationData.length) return;

        // const dates = this.directionData.map(item => new Date(item.Date));
        // this.minDate = new Date('2023-01-01');
        // this.maxDate = new Date();

        this.initSlider(this.minDate, this.maxDate);
        // this.startDate = this.minDate;
        // this.endDate = this.maxDate;
        this.updateMap();
    }

    initDates() {
        const now = new Date(new Date().toLocaleDateString('en-CA'));
        const threeMonthsAgo = new Date(now);
        threeMonthsAgo.setMonth(now.getMonth() - 3);

        this.minDate = threeMonthsAgo;
        this.maxDate = now;
        const dateStart = this.getEl('date-start');
        const dateEnd = this.getEl('date-end');
        if (dateStart) {
            dateStart.valueAsDate = this.minDate;
        }
        if (dateEnd) {
            dateEnd.valueAsDate = this.maxDate;
        }

        this.initSlider(this.minDate, this.maxDate);
        this.startDate = this.minDate;
        this.endDate = this.maxDate;
    }

    /**
     * Load all data from Flask endpoints
     */
    async loadAllData() {
        return this.dataStore.loadAllData();
    }

    /**
     * Toggle settlements display on/off
     */
    toggleSettlementsDisplay() {
        return this.settlements.toggleSettlementsDisplay();
    }

    /**
     * Get settlement color and size based on population
     */
    getSettlementStyle(population) {
        return this.settlements.getSettlementStyle(population);
    }

    /**
     * Display settlements on the map
     */
    displaySettlements() {
        return this.settlements.displaySettlements();
    }

    /**
     * Filter settlements based on cluster radius value
     */
    filterSettlementsByRadius() {
        return this.settlements.filterSettlementsByRadius();
    }

    /** Render the selected settlement timeline source and stage. */
    renderSettlementTimeline() {
        return this.settlements.renderSettlementTimeline();
    }

    /** Render settlement fight-duration aggregation as map hexes. */
    renderSettlementProgressHeatmap() {
        return this.settlements.renderSettlementProgressHeatmap();
    }

    /**
     * Fetch settlement boundary from offline data or Nominatim API
     */
    async fetchSettlementBoundary(osm_id, osm_type) {
        return this.settlements.fetchSettlementBoundary(osm_id, osm_type);
    }

    /**
     * Render settlement boundaries for visible settlements (incremental)
     */
    async renderSettlementBoundaries() {
        return this.settlements.renderSettlementBoundaries();
    }

    /**
     * Toggle settlement boundaries display
     */
    toggleSettlementBoundaries() {
        return this.settlements.toggleSettlementBoundaries();
    }

    toggleSettlementBuffers() {
        return this.settlements.toggleSettlementBuffers();
    }

    toggleLocalBoundaries() {
        return this.settlements.toggleLocalBoundaries();
    }

    renderLocalBoundaries() {
        return this.settlements.renderLocalBoundaries();
    }

    toggleSettlementNames() {
        return this.settlements.toggleSettlementNames();
    }

    renderSettlementNames() {
        return this.settlements.renderSettlementNames();
    }

    /**
     * Show settlement boundaries loader
     */
    showBoundariesLoader() {
        return this.settlements.showBoundariesLoader();
    }

    /**
     * Update settlement boundaries loader progress
     */
    updateBoundariesLoader(percentage, text) {
        return this.settlements.updateBoundariesLoader(percentage, text);
    }

    /**
     * Hide settlement boundaries loader
     */
    hideBoundariesLoader() {
        return this.settlements.hideBoundariesLoader();
    }

    /**
     * The selection as one turf feature, or null when nothing is selected. Same
     * union-with-fallback idiom the polygon comparison uses inline; anything that
     * needs to clip geometry to the selection can share this one.
     */
    getSelectionMask() {
        if (!this.selectedPolygons || this.selectedPolygons.length === 0) return null;
        return this.selectedPolygons.reduce((acc, polygon) => {
            try {
                const geoJSON = polygon.toGeoJSON();
                return acc ? turf.union(acc, geoJSON) : geoJSON;
            } catch (error) {
                console.warn('Error merging selected polygons, using what merged so far:', error);
                return acc;
            }
        }, null);
    }

    /**
     * Check if a settlement point is within any selected user-drawn polygon
     */
    isSettlementInSelectedPolygons(coords) {
        if (!this.selectedPolygons || this.selectedPolygons.length === 0) {
            return false;
        }

        const point = turf.point([coords[0], coords[1]]); // turf expects [lng, lat]

        for (const polygon of this.selectedPolygons) {
            try {
                const geoJSON = polygon.toGeoJSON();
                if (turf.booleanPointInPolygon(point, geoJSON)) {
                    return true;
                }
            } catch (error) {
                console.warn('Error checking selected polygon:', error);
            }
        }

        return false;
    }

    /**
     * Check if a settlement point is within a specific predefined region
     */
    isSettlementInPredefinedRegion(coords, regionName) {
        if (!this.regionPolygons[regionName]) {
            return false;
        }

        const point = turf.point([coords[0], coords[1]]); // turf expects [lng, lat]

        try {
            const polygon = this.regionPolygonCache.get(regionName);
            if (!polygon) {
                return false;
            }
            return turf.booleanPointInPolygon(point, polygon);
        } catch (error) {
            console.warn(`Error checking predefined region ${regionName}:`, error);
            return false;
        }
    }

    /**
     * Check if a settlement point is within any selected region
     */
    isSettlementInSelectedRegions(coords) {
        if (!this.selectRegions.length) {
            return true; // If no regions selected, show all settlements
        }

        const point = turf.point([coords[0], coords[1]]); // turf expects [lng, lat]

        for (const regionName of this.selectRegions) {
            if (this.regionPolygons[regionName]) {
                try {
                    const polygon = this.regionPolygonCache.get(regionName);
                    if (!polygon) {
                        continue;
                    }
                    if (turf.booleanPointInPolygon(point, polygon)) {
                        return true;
                    }
                } catch (error) {
                    console.warn(`Error checking region ${regionName}:`, error);
                }
            }
        }

        return false;
    }

    /**
     * Handle settlement search
     */
    handleSettlementSearch(searchTerm) {
        return this.settlements.handleSettlementSearch(searchTerm);
    }
}
