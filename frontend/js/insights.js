/* ============================================
   INSIGHTS.JS - Weather Insights
   ============================================ */

const InsightsEngine = {
    generateSummary(weatherData) {
        const { main, weather, wind, visibility } = weatherData;
        const condition = weather[0].main;
        const temp = Math.round(main.temp);
        const feelsLike = Math.round(main.feels_like);
        const humidity = main.humidity;
        const windSpeed = Math.round(wind.speed * 3.6);

        let summary = `${condition} with temperatures around ${temp}C`;

        if (feelsLike < temp - 3) {
            summary += ` and it feels colder at ${feelsLike}C.`;
        } else if (feelsLike > temp + 3) {
            summary += ` and it feels warmer at ${feelsLike}C.`;
        } else {
            summary += '.';
        }

        if (humidity > 80) {
            summary += ` Humidity is high at ${humidity}%.`;
        } else if (humidity < 30) {
            summary += ` Humidity is low at ${humidity}%.`;
        } else {
            summary += ` Humidity is moderate at ${humidity}%.`;
        }

        if (windSpeed > 20) {
            summary += ` Winds are noticeable at ${windSpeed} km/h.`;
        }

        if (visibility < 1000) {
            summary += ` Visibility is reduced to ${(visibility / 1000).toFixed(1)} km.`;
        }

        return summary;
    },

    getClothingRecommendations(weatherData) {
        const temp = Math.round(weatherData.main.temp);
        const condition = weatherData.weather[0].main.toLowerCase();
        const humidity = weatherData.main.humidity;
        const windSpeed = weatherData.wind.speed * 3.6;
        const recommendations = [];

        if (temp <= 0) {
            recommendations.push('Heavy winter coat');
            recommendations.push('Thermal layers');
            recommendations.push('Insulated footwear');
        } else if (temp <= 10) {
            recommendations.push('Warm jacket');
            recommendations.push('Long sleeves');
            recommendations.push('Closed shoes');
        } else if (temp <= 20) {
            recommendations.push('Light jacket or breathable layers');
            recommendations.push('Comfortable everyday wear');
        } else if (temp <= 28) {
            recommendations.push('T-shirt or light top');
            recommendations.push('Breathable fabrics');
            recommendations.push('Sunscreen');
        } else {
            recommendations.push('Very light clothing');
            recommendations.push('Sun protection');
            recommendations.push('Keep water with you');
        }

        if (condition.includes('rain')) {
            recommendations.push('Carry an umbrella or waterproof layer');
        }

        if (windSpeed > 30) {
            recommendations.push('Add a wind resistant outer layer');
        }

        if (humidity > 85) {
            recommendations.push('Choose moisture-friendly fabrics');
        }

        return recommendations;
    },

    getActivitySuggestions(weatherData) {
        const temp = Math.round(weatherData.main.temp);
        const condition = weatherData.weather[0].main.toLowerCase();
        const windSpeed = weatherData.wind.speed * 3.6;
        const recommended = [];
        const notRecommended = [];
        const places = [];

        if (temp >= 20 && temp <= 28) {
            recommended.push('Walking or jogging');
            recommended.push('Outdoor sports');
            recommended.push('Park visits');
            places.push('waterfront promenade', 'city park', 'open-air cafe district');
        } else if (temp >= 28) {
            recommended.push('Pool time');
            recommended.push('Light outdoor plans in shade');
            notRecommended.push('Intense midday exercise');
            places.push('indoor mall', 'ice cream street', 'rooftop cafe after sunset');
        } else if (temp <= 10) {
            recommended.push('Layered outdoor errands');
            recommended.push('Short outdoor walks');
            notRecommended.push('Long exposure without warm clothing');
            places.push('museum', 'indoor food market', 'cozy coffee shop');
        }

        if (condition.includes('rain')) {
            recommended.push('Indoor activities');
            notRecommended.push('Picnics or open-air plans');
            places.push('movie theater', 'arcade', 'indoor play zone');
        } else if (condition.includes('clear') || condition.includes('sunny')) {
            recommended.push('Photography');
            recommended.push('Cafes, parks, and sightseeing');
            places.push('botanical garden', 'viewpoint', 'historic walking area');
        }

        if (windSpeed > 20) {
            notRecommended.push('Loose outdoor setups');
        }

        return {
            recommended,
            notRecommended,
            places: [...new Set(places)].slice(0, 4)
        };
    },

    getHealthRecommendations(weatherData) {
        const temp = Math.round(weatherData.main.temp);
        const humidity = weatherData.main.humidity;
        const condition = weatherData.weather[0].main.toLowerCase();
        const windSpeed = weatherData.wind.speed * 3.6;
        const tips = [];
        const foods = [];

        if (temp > 30) {
            tips.push('Stay hydrated and limit time in direct afternoon sun');
            tips.push('Use sunscreen and lighter clothing');
            foods.push('coconut water', 'fresh fruits with high water content', 'curd or yogurt');
        }

        if (temp < 5) {
            tips.push('Keep hands and ears covered if you are outside for long');
            foods.push('warm soups', 'herbal tea', 'protein-rich hot meals');
        }

        if (humidity > 70) {
            tips.push('High humidity can make the air feel heavier than the reading suggests');
            foods.push('light meals with vegetables');
        }

        if (humidity < 30) {
            tips.push('Low humidity can dry your skin and throat');
            foods.push('water-rich foods');
        }

        if (condition.includes('rain')) {
            tips.push('Wet conditions may affect sensitive joints and allergies');
            foods.push('warm cooked food', 'ginger tea');
        }

        if (windSpeed > 40) {
            tips.push('Strong winds can cause eye irritation and tougher travel conditions');
        }

        if (!tips.length) {
            tips.push('Conditions look fairly balanced for normal outdoor activity');
            foods.push('balanced meals and regular water intake');
        }

        return {
            tips,
            foods: [...new Set(foods)].slice(0, 4)
        };
    },

    getBestTimeToGoOut(forecastData) {
        if (!forecastData || forecastData.length === 0) return null;

        let bestForecast = null;
        let bestScore = -1;

        forecastData.forEach((forecast) => {
            const score = this.calculateActivityScore(forecast);
            if (score > bestScore) {
                bestScore = score;
                bestForecast = forecast;
            }
        });

        return {
            forecast: bestForecast,
            score: bestScore.toFixed(0),
            recommendation: bestScore > 75 ? 'Great time' : bestScore > 50 ? 'Reasonable time' : 'Less ideal time'
        };
    },

    calculateActivityScore(forecast) {
        const { main, weather, wind } = forecast;
        const tempScore = 100 - Math.abs(main.temp - 22) * 2;
        const windScore = Math.max(0, 100 - wind.speed * 3.6);
        const rainScore = weather[0].main.toLowerCase().includes('rain') ? 30 : 100;
        return (tempScore * 0.4) + (windScore * 0.3) + (rainScore * 0.3);
    },

    getPollenForecast(weatherData) {
        const { main, weather } = weatherData;
        const temp = main.temp;
        const humidity = main.humidity;
        const condition = weather[0].main.toLowerCase();

        let pollenLevel = 'Low';
        let pollenScore = 20;

        if (humidity > 70 && temp > 15) pollenScore += 30;
        if (condition.includes('clear') && temp > 18) pollenScore += 20;
        if (condition.includes('rain')) pollenScore = Math.max(10, pollenScore - 40);

        if (pollenScore > 70) pollenLevel = 'Very High';
        else if (pollenScore > 50) pollenLevel = 'High';
        else if (pollenScore > 30) pollenLevel = 'Moderate';

        return {
            level: pollenLevel,
            score: pollenScore,
            affectsAllergies: pollenScore > 40,
            recommendation: pollenScore > 50
                ? 'Keep windows closed and reduce exposure if allergies are active'
                : 'Regular allergy precautions should be enough'
        };
    },

    getUVIndexRecommendations(weatherData) {
        const condition = weatherData.weather[0].main.toLowerCase();
        const hour = new Date().getHours();
        const isDaytime = hour >= 6 && hour <= 20;

        let uvIndex = 3;
        if (isDaytime) {
            if (condition.includes('clear')) uvIndex = 8;
            else if (condition.includes('cloud')) uvIndex = 4;
            else if (condition.includes('rain')) uvIndex = 2;
            if (hour >= 10 && hour <= 16) uvIndex += 2;
        } else {
            uvIndex = 0;
        }

        uvIndex = Math.min(11, uvIndex);
        const labels = ['Low', 'Low', 'Low', 'Low', 'Moderate', 'Moderate', 'High', 'High', 'Very High', 'Very High', 'Extreme', 'Extreme'];
        const messages = {
            0: 'No protection needed',
            1: 'Minimal protection needed',
            2: 'Use sunscreen for longer outdoor time',
            3: 'Use sunscreen for longer outdoor time',
            4: 'Use sunscreen and look for shade at midday',
            5: 'Use sunscreen and shade at midday',
            6: 'Limit direct midday exposure',
            7: 'Use strong sun protection',
            8: 'Avoid extended midday sun if possible',
            9: 'Avoid strong direct sunlight',
            10: 'Extreme UV, keep exposure short',
            11: 'Extreme UV, keep exposure short'
        };

        return {
            index: uvIndex,
            level: labels[uvIndex],
            recommendation: messages[uvIndex]
        };
    },

    getFullInsight(weatherData, forecastData = null) {
        return {
            summary: this.generateSummary(weatherData),
            clothing: this.getClothingRecommendations(weatherData),
            activities: this.getActivitySuggestions(weatherData),
            health: this.getHealthRecommendations(weatherData),
            pollen: this.getPollenForecast(weatherData),
            uvIndex: this.getUVIndexRecommendations(weatherData),
            bestTime: forecastData ? this.getBestTimeToGoOut(forecastData) : null
        };
    }
};

console.log('Insights engine loaded');
