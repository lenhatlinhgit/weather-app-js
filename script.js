function callapi(cityname) {
            thongbao.classList.remove("hide");
            container.classList.add("hide");

            const canvas = document.getElementById("forecast-chart");
            const ctx = canvas.getContext("2d");
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            fetch(`https://api.weatherapi.com/v1/forecast.json?key=05b9fec117e64f42b5781723251712&q=${cityname}&days=7`)
                .then(response => response.json())
                .then(data => {
                    if (data.error) {
                        thongbao.innerHTML = "Requested information not found";
                        return;
                    }

                    const cityname = data.location.region;
                    const country = data.location.country;
                    const temp = data.current.temp_c;
                    const current = data.current.condition.text;
                    const forecast = data.forecast.forecastday;

                    let content1 = `<table><thead><tr>
                        <th>Date</th><th>Weather</th><th>Average Temperature</th>
                        <th>Max Temperature</th><th>Min Temperature</th>
                    </tr></thead><tbody>`;

                    forecast.forEach((d, i) => {
                        let day = i === 0 ? "Today" : i === 1 ? "Tomorrow" : i === 2 ? "The day after tomorrow" : d.date;
                        content1 += `<tr>
                            <td data-label="Date">${day}</td>
                            <td data-label="Weather">${d.day.condition.text}</td>
                            <td data-label="Average Temperature">${d.day.avgtemp_c.toFixed(2)}°C</td>
                            <td data-label="Max Temperature">${d.day.maxtemp_c}°C</td>
                            <td data-label="Min Temperature">${d.day.mintemp_c}°C</td>
                        </tr>`;
                    });

                    content1 += `</tbody></table>`;

                    weather.innerHTML = `
                        <h1>${cityname} - ${country}</h1>
                        <h2>Current temperature: ${temp}°C<br>Current weather: ${current}</h2>
                        ${content1}
                    `;

                    const labels = [];
                    const temps = [];

                    forecast.forEach((d, i) => {
                        labels.push(i === 0 ? "Today" : i === 1 ? "Tomorrow" : i === 2 ? "After tomorrow" : d.date);
                        temps.push(d.day.avgtemp_c);
                    });

                    drawBarChart(labels, temps);

                    thongbao.classList.add("hide");
                    container.classList.remove("hide");
                })
                .catch(() => {
                    thongbao.innerHTML = "API error";
                });
        }

        document.getElementById("weather-form").addEventListener("submit", e => {
            e.preventDefault();
            callapi(document.getElementById("city-input").value);
        });

        function drawBarChart(labels, temps) {
            const canvas = document.getElementById("forecast-chart");
            const ctx = canvas.getContext("2d");

            const padding = 50;
            const maxTemp = Math.max(...temps);
            const minTemp = Math.min(...temps);
            const barWidth = (canvas.width - padding * 2) / temps.length - 20;

            ctx.beginPath();
            ctx.moveTo(padding, padding);
            ctx.lineTo(padding, canvas.height - padding);
            ctx.lineTo(canvas.width - padding, canvas.height - padding);
            ctx.stroke();

            temps.forEach((t, i) => {
                const barHeight = 20 + (t - minTemp) * ((canvas.height - padding * 2 - 20) / (maxTemp - minTemp));
                const x = padding + i * (barWidth + 20);
                const y = canvas.height - padding - barHeight;

                ctx.fillStyle = "#4da6ff";
                ctx.fillRect(x, y, barWidth, barHeight);

                ctx.fillStyle = "black";
                ctx.fillText(t.toFixed(1) + "°C", x + 3, y - 5);
                ctx.fillText(labels[i], x, canvas.height - padding + 15);
            });
        }