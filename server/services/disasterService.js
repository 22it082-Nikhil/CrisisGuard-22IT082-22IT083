const axios = require('axios');
const NodeCache = require('node-cache');

class DisasterService {
    constructor() {
        this.cache = new NodeCache({ stdTTL: 300 }); // 5 minutes cache
        this.updateInterval = 5 * 60 * 1000; // 5 minutes
        this.activeAlerts = [];
        this.sources = {
            nasa: {
                name: 'NASA EONET',
                url: 'https://eonet.gsfc.nasa.gov/api/v3/events',
                enabled: true
            },
            gdacs: {
                name: 'GDACS',
                url: 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH',
                enabled: true,
                params: {
                    eventlist: 'EQ,TC,FL,VO',
                    alertlevel: 'red,orange',
                    from: 'today-30days',
                    to: 'today',
                    limit: 50
                }
            },
            reliefweb: {
                name: 'ReliefWeb',
                url: 'https://api.reliefweb.int/v1/disasters',
                enabled: true,
                params: {
                    appname: 'crisisguard',
                    profile: 'full',
                    preset: 'latest',
                    limit: 50
                }
            }
        };
    }

    async initialize() {
        console.log('🚀 Initializing Disaster Alert Service...');
        await this.fetchAllAlerts();
        setInterval(() => this.fetchAllAlerts(), this.updateInterval);
    }

    async fetchAllAlerts() {
        try {
            console.log('🔄 Fetching disaster alerts from all sources...');
            
            // Fetch from all sources in parallel
            const [nasaAlerts, gdacsAlerts, reliefWebAlerts] = await Promise.all([
                this.fetchNASAEONETAlerts(),
                this.fetchGDACSAlerts(),
                this.fetchReliefWebAlerts()
            ]);

            // Combine and deduplicate alerts
            let allAlerts = [
                ...(nasaAlerts || []),
                ...(gdacsAlerts || []),
                ...(reliefWebAlerts || [])
            ];

            this.activeAlerts = this.deduplicateAlerts(allAlerts);
            console.log(`✅ Fetched ${this.activeAlerts.length} disaster alerts`);
            
            return this.activeAlerts;
        } catch (error) {
            console.error('❌ Error fetching disaster alerts:', error.message);
            throw error;
        }
    }

    deduplicateAlerts(alerts) {
        const uniqueAlerts = [];
        const seenIds = new Set();

        for (const alert of alerts) {
            if (!seenIds.has(alert.id)) {
                seenIds.add(alert.id);
                uniqueAlerts.push(alert);
            }
        }

        return uniqueAlerts;
    }

    // API Fetch Methods
    async fetchNASAEONETAlerts() {
        if (!this.sources.nasa.enabled) return [];
        
        try {
            console.log('🌍 Fetching NASA EONET alerts...');
            const response = await axios.get(this.sources.nasa.url, {
                params: {
                    status: 'open',
                    limit: 50
                },
                timeout: 10000 // 10 second timeout
            });

            if (response.data && response.data.events) {
                return response.data.events.map(event => this.formatNASAEvent(event));
            }
            return [];
        } catch (error) {
            console.error('❌ Error fetching NASA EONET alerts:', error.message);
            return [];
        }
    }

    async fetchGDACSAlerts() {
        if (!this.sources.gdacs.enabled) return [];
        
        try {
            console.log('🌪️ Fetching GDACS alerts...');
            const response = await axios.get(this.sources.gdacs.url, {
                params: this.sources.gdacs.params,
                timeout: 10000,
                headers: {
                    'User-Agent': 'CrisisGuard/1.0 (crisisguard@example.com)'
                }
            });

            if (response.data && response.data.features) {
                return response.data.features.map(feature => this.formatGDACSEvent(feature));
            }
            return [];
        } catch (error) {
            console.error('❌ Error fetching GDACS alerts:', error.message);
            return [];
        }
    }

    async fetchReliefWebAlerts() {
        if (!this.sources.reliefweb.enabled) return [];
        
        try {
            console.log('🆘 Fetching ReliefWeb alerts...');
            const response = await axios.get(this.sources.reliefweb.url, {
                params: this.sources.reliefweb.params,
                timeout: 10000
            });

            if (response.data && response.data.data) {
                return response.data.data.map(disaster => this.formatReliefWebEvent(disaster));
            }
            return [];
        } catch (error) {
            console.error('❌ Error fetching ReliefWeb alerts:', error.message);
            return [];
        }
    }

    // Formatting Methods
    formatNASAEvent(event) {
        const coordinates = event.geometry?.[0]?.coordinates || [0, 0];
        const date = new Date(event.geometry?.[0]?.date || event.lastDate || Date.now());
        
        return {
            id: `nasa-${event.id}`,
            source: 'NASA EONET',
            title: event.title,
            description: event.description || 'No description available',
            category: event.categories?.[0]?.title || 'Unknown',
            severity: this.getSeverity(event.categories?.[0]?.id || ''),
            publishedAt: date.toISOString(),
            updatedAt: new Date(event.lastDate || date).toISOString(),
            location: {
                name: this.getLocationName(event.categories?.[0]?.id || '', coordinates),
                coordinates: [coordinates[1], coordinates[0]] // Convert to [lat, lng]
            },
            url: event.sources?.[0]?.url || 'https://eonet.gsfc.nasa.gov/',
            imageUrl: this.getImageForCategory(event.categories?.[0]?.id || ''),
            status: 'active'
        };
    }

    formatGDACSEvent(feature) {
        const props = feature.properties || {};
        const coordinates = feature.geometry?.coordinates || [0, 0];
        
        return {
            id: `gdacs-${feature.id || Date.now()}`,
            source: 'GDACS',
            title: `${props.eventname || 'Disaster Event'} - ${props.eventtype || 'Event'}`,
            description: props.alertlevel ? `${props.alertlevel} alert` : 'No description available',
            category: this.mapGDACSCategory(props.eventtype),
            severity: this.mapGDACSSeverity(props.alertlevel),
            publishedAt: new Date(props.fromdate || Date.now()).toISOString(),
            updatedAt: new Date(props.lastupdate || props.fromdate || Date.now()).toISOString(),
            location: {
                name: props.country || 'Unknown Location',
                coordinates: [coordinates[1], coordinates[0]] // Convert to [lat, lng]
            },
            url: props.url || 'https://www.gdacs.org/',
            imageUrl: this.getImageForCategory(props.eventtype),
            status: 'active',
            population: props.population,
            alertScore: this.calculateAlertScore(props)
        };
    }

    formatReliefWebEvent(disaster) {
        const fields = disaster.fields || {};
        const coordinates = fields.country?.[0]?.location?.latlng || [0, 0];
        
        return {
            id: `rw-${disaster.id}`,
            source: 'ReliefWeb',
            title: fields.name || 'Disaster Event',
            description: fields.description || 'No description available',
            category: fields.primary_type?.name || 'Disaster',
            severity: this.mapReliefWebSeverity(fields.status || ''),
            publishedAt: fields.date?.created || new Date().toISOString(),
            updatedAt: fields.date?.lastupdated || new Date().toISOString(),
            location: {
                name: fields.country?.[0]?.name || 'Unknown Location',
                coordinates: [coordinates[1], coordinates[0]] // Convert to [lat, lng]
            },
            url: fields.url || 'https://reliefweb.int/',
            imageUrl: this.getImageForCategory(fields.primary_type?.name || ''),
            status: fields.status || 'ongoing'
        };
    }

    // Helper Methods
    getSeverity(categoryId) {
        const severityMap = {
            'severeStorms': 'High',
            'wildfires': 'High',
            'volcanoes': 'High',
            'seaLakeIce': 'High',
            'earthquakes': 'Medium',
            'floods': 'Medium',
            'landslides': 'Medium',
            'drought': 'Low',
            'temperatureExtremes': 'Low',
            'manmade': 'Low'
        };
        
        return severityMap[categoryId] || 'Medium';
    }

    mapGDACSCategory(eventType) {
        const categoryMap = {
            'EQ': 'Earthquake',
            'TC': 'Tropical Cyclone',
            'FL': 'Flood',
            'VO': 'Volcano',
            'DR': 'Drought',
            'WF': 'Wildfire'
        };
        return categoryMap[eventType] || 'Natural Disaster';
    }

    mapGDACSSeverity(alertLevel) {
        const severityMap = {
            'Red': 'High',
            'Orange': 'Medium',
            'Green': 'Low'
        };
        return severityMap[alertLevel] || 'Medium';
    }

    mapReliefWebSeverity(status) {
        const severityMap = {
            'alert': 'High',
            'ongoing': 'Medium',
            'past': 'Low'
        };
        return severityMap[status.toLowerCase()] || 'Medium';
    }

    getLocationName(categoryId, coordinates) {
        // In a real app, you would use reverse geocoding here
        return 'Global';
    }

    getImageForCategory(category) {
        const images = {
            'earthquake': 'https://example.com/images/earthquake.jpg',
            'flood': 'https://example.com/images/flood.jpg',
            'wildfire': 'https://example.com/images/wildfire.jpg',
            'volcano': 'https://example.com/images/volcano.jpg',
            'cyclone': 'https://example.com/images/cyclone.jpg',
            'drought': 'https://example.com/images/drought.jpg'
        };
        
        const categoryLower = category?.toLowerCase() || '';
        for (const [key, value] of Object.entries(images)) {
            if (categoryLower.includes(key)) {
                return value;
            }
        }
        return 'https://example.com/images/default-disaster.jpg';
    }

    calculateAlertScore(props) {
        let score = 0;
        
        // Base score from alert level
        if (props.alertlevel === 'Red') score += 8;
        else if (props.alertlevel === 'Orange') score += 5;
        else if (props.alertlevel === 'Green') score += 2;
        
        // Adjust based on population
        if (props.population > 1000000) score += 2;
        else if (props.population > 100000) score += 1;
        
        return Math.min(10, Math.max(1, score)); // Ensure score is between 1-10
    }

    // API Methods
    getAlerts(filters = {}) {
        console.log('Filtering alerts with:', filters);
        let filteredAlerts = [...this.activeAlerts];
        
        // Apply category filter if provided
        if (filters.category) {
            filteredAlerts = filteredAlerts.filter(alert => 
                alert.category && 
                alert.category.toLowerCase().includes(filters.category.toLowerCase())
            );
        }
        
        // Apply severity filter if provided
        if (filters.severity) {
            filteredAlerts = filteredAlerts.filter(alert => 
                alert.severity && 
                alert.severity.toLowerCase() === filters.severity.toLowerCase()
            );
        }
        
        // Apply search filter if provided
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filteredAlerts = filteredAlerts.filter(alert => 
                (alert.title && alert.title.toLowerCase().includes(searchTerm)) ||
                (alert.description && alert.description.toLowerCase().includes(searchTerm)) ||
                (alert.location?.name?.toLowerCase().includes(searchTerm) || false)
            );
        }
        
        // Apply sorting (newest first by default)
        filteredAlerts.sort((a, b) => {
            return new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);
        });

        // Apply pagination if limit is provided
        if (filters.limit) {
            const page = parseInt(filters.page) || 1;
            const limit = parseInt(filters.limit) || 10;
            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + limit;
            const paginatedAlerts = filteredAlerts.slice(startIndex, endIndex);
            
            return {
                data: paginatedAlerts,
                pagination: {
                    total: filteredAlerts.length,
                    page,
                    limit,
                    totalPages: Math.ceil(filteredAlerts.length / limit),
                    hasNext: endIndex < filteredAlerts.length,
                    hasPrev: startIndex > 0
                }
            };
        }
        
        // Return all results if no pagination
        return {
            data: filteredAlerts,
            pagination: {
                total: filteredAlerts.length,
                page: 1,
                limit: filteredAlerts.length,
                totalPages: 1,
                hasNext: false,
                hasPrev: false
            }
        };
    }

    getCategories() {
        const categories = new Set();
        this.activeAlerts.forEach(alert => {
            if (alert.category) {
                categories.add(alert.category);
            }
        });
        return Array.from(categories).sort();
    }

    getSources() {
        return Object.entries(this.sources)
            .filter(([_, source]) => source.enabled)
            .map(([key, source]) => ({
                id: key,
                name: source.name,
                enabled: source.enabled,
                connected: true, // We'll update this based on actual connection status
                lastUpdated: new Date().toISOString()
            }));
    }
}

module.exports = new DisasterService();
