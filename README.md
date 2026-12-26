# Boarding Simulator ✈

**Which passengers should board first?** Race up to six planes on the same clock, watch the aisle clog up, and test whether the winning strategy holds up over 1,000 flights.

[**Launch Boarding Simulator →**](https://koul.github.io/boarding-simulator/) · [Download the offline app](https://github.com/koul/boarding-simulator/raw/refs/heads/main/index.html) · [How the model works](#how-the-model-works) · [Research](#research)

[![Four Airbus A320 cabins at 05:10. The Steffen strategy has seated 128 passengers while random boarding has seated 62.](screenshots/race.png)](https://koul.github.io/boarding-simulator/)

## Try a five-minute experiment

1. Open **Race** with the default Airbus A320, **Ready queue** and seed **18**.
2. Press play. Pause at **05:10** and compare the number of passengers seated.
3. Watch **Window first** and **Reverse pyramid** through the finish. Which one overtakes the other?
4. Switch to **Timed arrivals** and race again. How much of the leader’s advantage survives when the plane has to wait for passengers?

Here’s the first race, using the default 180-seat cabin and one shared passenger list.

| Strategy | Seated at 05:10 | Finish time |
|---|---:|---:|
| Steffen | 128 | **07:07** |
| Reverse pyramid | 81 | 11:28 |
| Window first | 95 | 11:36 |
| Random | 62 | 14:46 |

Window first has a 14-passenger lead over Reverse pyramid at the checkpoint, yet finishes eight seconds later. These are simulated outcomes for one seed. **Analyze** lets you see how often a result repeats.

## Follow a passenger

In **Simulate**, zoom into a row and drag the timeline. Purple passengers are walking, orange passengers are stowing bags, and red passengers are waiting. Yellow marks passengers who stand up so a seatmate can get past. The heatmap adds up the time people spend waiting at each row.

![A 400-seat Boeing 777 in Simulate, with two aisles, a ranking of all nine methods and a congestion map for each aisle.](screenshots/simulate.png)

Choose from 11 layouts, including a 76-seat E175, a twin-aisle 777, a two-deck A380, a 72-seat experimental cabin and an 850-seat stress test. Aircraft presets use simplified economy layouts. Seat counts and cabin drawings are illustrative.

## Compare strategies

**Analyze** runs 20, 100 or 1,000 passenger lists per layout across all nine strategies. At the largest setting that’s **99,000 simulated boardings**. Select a different aircraft to inspect its table, or use **Export CSV** for the individual runs.

![Twenty runs per layout with strategy rankings and a heatmap comparing all 11 cabins.](screenshots/analysis.png)

- **5th–95th percentiles** show how much individual flights vary.
- **95% CI ±** estimates uncertainty around the mean, in seconds.
- **Win share** divides credit evenly when strategies tie.
- **Saved vs random** compares each method with random boarding on the same list.
- **Heatmap colors** compare methods within one aircraft column. Read the times to compare different planes.

## Nine boarding strategies

| Strategy | How the line forms |
|---|---|
| Random | Shuffle everyone while keeping seats assigned. |
| Back to front | Call geographic zones from the rear forward. Shuffle within each zone. |
| Front to back | Reverse the zone order and start near the door. |
| Strict row by row | Work forward from the last row, seating the deepest positions first within each row. |
| Window first (WILMA) | Fill the seats farthest from their assigned aisle, then work inward. |
| Rotating zones | Alternate between the rear and front zones toward the middle. |
| Reverse pyramid | Combine seat depth and distance from the rear into diagonal groups. |
| Steffen | Alternate rows from the rear, separating passengers by seat depth and aisle side. |
| Modified Steffen | Shuffle passengers within four groups based on row parity and aisle side. |

For twin aisles, the model assigns each seat to its nearest aisle. Equidistant center seats alternate by row. The two Steffen methods are adaptations for the supported layouts.

## How the model works

The clock starts when the first passenger enters and stops when the last passenger sits down. The simulator schedules movement through 0.4 m aisle cells. Each cell has a release time, so a person stowing a bag can hold up the people behind them. Seating takes longer when a passenger must move past an occupied seat. Playback and statistical analysis use the same scheduler.

Every strategy in a comparison gets the same assigned seats, walking speeds, bags and arrival schedule. Keep the seed **and settings** fixed to reproduce a run. Changing arrival mode can also change individual passenger traits because it changes how the random numbers are drawn.

| Setting | Default | Basis |
|---|---|---|
| Door arrivals | Ready queue | Scenario choice. Timed mode uses exponential gaps averaging 3.7 s [1]. |
| Walking | 0.8 m/s, ±20% | Base speed and cell size follow [2]. Variation is an assumption. |
| Carry-ons | 90% probability, 14 s mean storage | Probability is an assumption. Storage uses a Weibull distribution based on [1]. |
| Seating | 2.4 s per movement | Estimated duration with 1, 4, 5 or 9 movements based on [1]. |
| Cabin | Full, 0.8 m row spacing | Adjustable scenario assumptions. |
| Order | Five zones, 0% out of order | Adjustable for applicable strategies. |

The model uses one front door. It omits finite bin capacity, family groups, airline priority rules and travel between decks or aisles. Standing passengers are animated within the row interaction. They do not reserve extra aisle cells.

### How close is it to a real boarding trial?

Open **Analyze → Reality check** to compare five strategies with the 72-person mock-cabin experiment in [3]. Default mean times exceed those observations by **48–112%**. Use the optional fitted preset to explore how much storage and seating times matter.

The preset fits only Steffen and Random. On the three methods held back from fitting, the mean differences are −3% for Window first, +19% for Strict row by row and −18% for Rotating zones. The experiment recorded one run per method. Treat these comparisons as a check on the model’s limitations, especially when extrapolating to larger planes.

## Run locally

Download [index.html](index.html) and open it in a modern browser. All styling, drawing and simulation code lives in that file. It works offline without a server, dependencies, a build step or an API key. Only the optional research links need a network connection.

To run the optional regression checks with Node.js, use the following command from the repository root.

```sh
node tests/checks.cjs
```

The checks exercise 1,188 combinations of layouts, methods and passenger lists. They verify reproducibility, unique seat assignments, aisle-cell occupancy, and agreement between playback and analysis.

## Research

1. Michael Schultz (2018). [Field Trial Measurements to Validate a Stochastic Aircraft Boarding Model](https://doi.org/10.3390/aerospace5010027). *Aerospace*, 5(1), 27.
2. Michael Schultz (2014). [Boarding Efficiency](https://www.din.de/resource/blob/77752/3705e12af1f8f60a9f6ff4c24ba54140/praesentation-ila-boarding-michael-schultz-dlr-2014-data.pdf). German Aerospace Center, ILA Berlin.
3. Jason H. Steffen and Jon Hotchkiss (2012). [Experimental test of airplane boarding methods](https://arxiv.org/abs/1108.5211). *Journal of Air Transport Management*, 18(1), 64–67.
