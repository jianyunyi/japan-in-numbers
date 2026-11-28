/*
 * Japan in Numbers — A Statistical Atlas
 *
 * All chart marks in this file are drawn as native SVG. The fixed datasets
 * below are intentionally kept together, with their source context, so the
 * page renders without a network connection or third-party dependencies.
 *
 * The script expects the chart mounts and prefecture table in index.html.
 * It is safe to load before or after DOMContentLoaded.
 */
(function japanInNumbersCharts() {
  "use strict";

  /* -----------------------------------------------------------------------
   * Data
   * -------------------------------------------------------------------- */

  /**
   * Japan's total population, in millions.
   * Source: Statistics Bureau of Japan, Population Census and Population
   * Estimates; census and official estimates, as indicated by the reference
   * years. Values are rounded to one decimal place.
   */
  const POPULATION = Object.freeze([
    Object.freeze({ year: 1920, value: 56.0 }),
    Object.freeze({ year: 1930, value: 64.5 }),
    Object.freeze({ year: 1940, value: 73.1 }),
    Object.freeze({ year: 1950, value: 83.2 }),
    Object.freeze({ year: 1960, value: 94.3 }),
    Object.freeze({ year: 1970, value: 104.7 }),
    Object.freeze({ year: 1980, value: 117.1 }),
    Object.freeze({ year: 1990, value: 123.6 }),
    Object.freeze({ year: 2000, value: 126.9 }),
    Object.freeze({ year: 2010, value: 128.1 }),
    Object.freeze({ year: 2020, value: 126.1 }),
    Object.freeze({ year: 2024, value: 124.6 })
  ]);

  /**
   * Annual births and deaths, in thousands.
   * Source: Ministry of Health, Labour and Welfare, Vital Statistics.
   * Values are the rounded annual totals supplied for this atlas.
   */
  const BIRTHS_DEATHS = Object.freeze([
    Object.freeze({ year: 1970, births: 1934, deaths: 713 }),
    Object.freeze({ year: 1980, births: 1577, deaths: 722 }),
    Object.freeze({ year: 1990, births: 1222, deaths: 820 }),
    Object.freeze({ year: 2000, births: 1191, deaths: 962 }),
    Object.freeze({ year: 2010, births: 1071, deaths: 1197 }),
    Object.freeze({ year: 2020, births: 841, deaths: 1372 }),
    Object.freeze({ year: 2024, births: 721, deaths: 1618 })
  ]);

  /**
   * Age-group shares as percentages of the population.
   * Source: Statistics Bureau of Japan, Population Census and Population
   * Estimates. Age shares in each supplied row total 100 percent.
   */
  const AGE_SHARES = Object.freeze([
    Object.freeze({ year: 1970, young: 23.9, working: 69.0, old: 7.1 }),
    Object.freeze({ year: 1990, young: 18.2, working: 69.7, old: 12.1 }),
    Object.freeze({ year: 2010, young: 13.2, working: 63.8, old: 23.0 }),
    Object.freeze({ year: 2020, young: 12.0, working: 59.1, old: 28.9 }),
    Object.freeze({ year: 2024, young: 11.4, working: 59.3, old: 29.3 })
  ]);

  /**
   * Overall life expectancy at birth, in years.
   * Source: World Bank historical series and the official Japanese life-table
   * sources referenced in the page. This series contains total values only.
   */
  const LIFE = Object.freeze([
    Object.freeze({ year: 1960, value: 68.0 }),
    Object.freeze({ year: 1970, value: 72.0 }),
    Object.freeze({ year: 1980, value: 76.1 }),
    Object.freeze({ year: 1990, value: 79.0 }),
    Object.freeze({ year: 2000, value: 81.0 }),
    Object.freeze({ year: 2010, value: 82.9 }),
    Object.freeze({ year: 2020, value: 84.6 }),
    Object.freeze({ year: 2023, value: 84.0 })
  ]);

  /**
   * Rounded broad GDP composition, in percent.
   * Source: recent Cabinet Office national accounts / World Bank sector
   * composition, presented as the supplied, normalised three-sector shares.
   */
  const SECTORS = Object.freeze([
    Object.freeze({ name: "Services", value: 70 }),
    Object.freeze({ name: "Industry", value: 29 }),
    Object.freeze({ name: "Agriculture", value: 1 })
  ]);

  /**
   * The ten largest prefectures, population in thousands, 2020 census.
   * Source: Statistics Bureau of Japan, 2020 Population Census. The matching
   * values are already displayed in the accompanying HTML table.
   */
  const PREFECTURES = Object.freeze([
    Object.freeze({ name: "Tokyo", population: 14048 }),
    Object.freeze({ name: "Kanagawa", population: 9237 }),
    Object.freeze({ name: "Osaka", population: 8838 }),
    Object.freeze({ name: "Aichi", population: 7542 }),
    Object.freeze({ name: "Saitama", population: 7345 }),
    Object.freeze({ name: "Chiba", population: 6284 }),
    Object.freeze({ name: "Hyogo", population: 5465 }),
    Object.freeze({ name: "Hokkaido", population: 5225 }),
    Object.freeze({ name: "Fukuoka", population: 5135 }),
    Object.freeze({ name: "Shizuoka", population: 3633 })
  ]);

  /* -----------------------------------------------------------------------
   * Shared SVG configuration and formatters
   * -------------------------------------------------------------------- */

  const SVG_NS = "http://www.w3.org/2000/svg";

  const COLORS = Object.freeze({
    indigo: "#1E2A4A",
    vermillion: "#C73E2E",
    gold: "#C9A227",
    sage: "#7D8C5C",
    grid: "#E4DCC8",
    axis: "#AFA58F",
    text: "#58564F",
    paper: "#FAF6EE",
    white: "#FFFFFF"
  });

  const VIEW = Object.freeze({ width: 720, height: 360, barsHeight: 300 });

  const numberFormat = new Intl.NumberFormat("en-US");
  const oneDecimalFormat = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
  const percentFormat = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  });

  /**
   * Format an integer using a fixed, locale-independent English grouping.
   * Intl.NumberFormat supplies separators while the locale remains explicit.
   */
  function formatInteger(value) {
    return numberFormat.format(value);
  }

  /** Format a population or life value with exactly one decimal place. */
  function formatOneDecimal(value) {
    return oneDecimalFormat.format(value);
  }

  /** Format an age share without unnecessary trailing zeroes. */
  function formatPercent(value) {
    return percentFormat.format(value);
  }

  /**
   * Create an SVG element and assign its attributes without string-building
   * markup. Attribute values are always set through the DOM API.
   *
   * @param {string} name SVG local element name.
   * @param {Record<string, string|number|boolean>} [attributes]
   * @param {string} [text] Optional text content.
   * @returns {SVGElement}
   */
  function createSvgElement(name, attributes, text) {
    const element = document.createElementNS(SVG_NS, name);

    if (attributes) {
      Object.entries(attributes).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          element.setAttribute(key, String(value));
        }
      });
    }

    if (text !== undefined) {
      element.textContent = String(text);
    }

    return element;
  }

  /**
   * Append a native SVG text label. The page's chart CSS supplies the shared
   * typeface; explicit attributes keep alignment and numeric layout stable.
   */
  function appendText(parent, text, x, y, options) {
    const settings = options || {};
    const attributes = {
      x,
      y,
      fill: settings.fill || COLORS.text,
      "font-size": settings.fontSize || 11,
      "font-weight": settings.fontWeight || 400,
      "text-anchor": settings.anchor || "start",
      "dominant-baseline": settings.baseline || "alphabetic",
      "font-variant-numeric": "tabular-nums"
    };

    if (settings.letterSpacing) {
      attributes["letter-spacing"] = settings.letterSpacing;
    }

    const label = createSvgElement("text", attributes, text);
    parent.appendChild(label);
    return label;
  }

  /** Add an SVG title and description linked to its accessible image role. */
  function addAccessibleDescription(svg, id, titleText, descriptionText) {
    const titleId = `${id}-title`;
    const descriptionId = `${id}-description`;

    svg.setAttribute("role", "img");
    svg.setAttribute("aria-labelledby", `${titleId} ${descriptionId}`);

    svg.appendChild(createSvgElement("title", { id: titleId }, titleText));
    svg.appendChild(
      createSvgElement("desc", { id: descriptionId }, descriptionText)
    );
  }

  /**
   * Create the responsive SVG root used by every figure. The CSS sets its
   * rendered height to auto; the explicit viewBox preserves its proportions.
   */
  function createChartSvg(id, titleText, descriptionText, height) {
    const svgHeight = height || VIEW.height;
    const svg = createSvgElement("svg", {
      class: "chart-svg",
      width: "100%",
      height: svgHeight,
      viewBox: `0 0 ${VIEW.width} ${svgHeight}`,
      preserveAspectRatio: "xMidYMid meet"
    });

    addAccessibleDescription(svg, id, titleText, descriptionText);
    return svg;
  }

  /** Replace an existing chart mount with a newly rendered SVG. */
  function mountChart(id, svg) {
    const mount = document.getElementById(id);
    if (!mount) return false;

    mount.replaceChildren(svg);
    return true;
  }

  /** Keep the page legend swatches aligned with each chart's SVG palette. */
  function updateLegendSwatches(mountId, colors) {
    const mount = document.getElementById(mountId);
    const card = mount && mount.closest(".chart-card");
    const swatches = card
      ? Array.from(card.querySelectorAll(".chart-legend .legend-swatch"))
      : [];

    colors.forEach((color, index) => {
      if (swatches[index]) swatches[index].style.backgroundColor = color;
    });
  }

  /**
   * Draw a horizontal reference line and its y-axis label. Grid lines are
   * decorative for assistive technology because the SVG has a full summary.
   */
  function appendGridLine(svg, x1, x2, y, label, labelX, options) {
    const settings = options || {};
    const group = createSvgElement("g", { "aria-hidden": "true" });

    group.appendChild(
      createSvgElement("line", {
        class: "grid-line",
        x1,
        x2,
        y1: y,
        y2: y,
        stroke: COLORS.grid,
        "stroke-width": 1
      })
    );

    if (label !== null && label !== undefined) {
      group.appendChild(
        createSvgElement(
          "text",
          {
            x: labelX,
            y: y + (settings.labelOffset || 4),
            fill: COLORS.text,
            "font-size": settings.fontSize || 10,
            "text-anchor": settings.anchor || "end",
            "font-variant-numeric": "tabular-nums"
          },
          label
        )
      );
    }

    svg.appendChild(group);
    return group;
  }

  /** Draw a baseline or axis rule in the shared axis colour. */
  function appendAxisLine(svg, x1, y1, x2, y2) {
    const line = createSvgElement("line", {
      class: "axis-line",
      x1,
      y1,
      x2,
      y2,
      stroke: COLORS.axis,
      "stroke-width": 1
    });

    svg.appendChild(line);
    return line;
  }

  /**
   * Draw y gridlines for evenly spaced numeric ticks.
   * @param {SVGSVGElement} svg Destination chart.
   * @param {number[]} ticks Values, in display order.
   * @param {(value:number)=>number} scaleY Data-to-pixel conversion.
   * @param {(value:number)=>string} format Tick label formatter.
   */
  function appendYGrid(svg, ticks, scaleY, format, x1, x2, labelX, options) {
    ticks.forEach((tick) => {
      appendGridLine(svg, x1, x2, scaleY(tick), format(tick), labelX, options);
    });
  }

  /**
   * Add an x tick and its label, with space below the plotting baseline.
   * Its parent is marked decorative; the chart description supplies context.
   */
  function appendXTick(svg, x, baseline, label, options) {
    const settings = options || {};
    const group = createSvgElement("g", { "aria-hidden": "true" });

    group.appendChild(
      createSvgElement("line", {
        class: "axis-line",
        x1: x,
        x2: x,
        y1: baseline,
        y2: baseline + (settings.tickLength || 5),
        stroke: COLORS.axis,
        "stroke-width": 1
      })
    );

    group.appendChild(
      createSvgElement(
        "text",
        {
          x,
          y: baseline + (settings.labelOffset || 21),
          fill: COLORS.text,
          "font-size": settings.fontSize || 10,
          "text-anchor": settings.anchor || "middle",
          "font-variant-numeric": "tabular-nums"
        },
        label
      )
    );

    svg.appendChild(group);
    return group;
  }

  /** Map one value from a numeric data interval to an SVG y coordinate. */
  function linearY(value, minimum, maximum, top, bottom) {
    return bottom - ((value - minimum) / (maximum - minimum)) * (bottom - top);
  }

  /** Map one year from a time interval to an SVG x coordinate. */
  function linearX(value, minimum, maximum, left, right) {
    return left + ((value - minimum) / (maximum - minimum)) * (right - left);
  }

  /**
   * Give data markers a title and a useful keyboard-accessible label. Native
   * SVG title text provides a browser tooltip without external UI code.
   */
  function appendDataPoint(svg, point, color, accessibleLabel, radius) {
    const marker = createSvgElement("circle", {
      cx: point.x,
      cy: point.y,
      r: radius || 3.5,
      fill: COLORS.white,
      stroke: color,
      "stroke-width": 2,
      tabindex: 0,
      focusable: "true",
      role: "img",
      "aria-label": accessibleLabel
    });

    marker.appendChild(createSvgElement("title", {}, accessibleLabel));
    svg.appendChild(marker);
    return marker;
  }

  /**
   * Add a light pointer interaction to a line chart. The overlay only covers
   * the plotting area, so its transparent fill can receive pointer events
   * without changing the appearance of the SVG marks underneath it.
   */
  function addLineChartInteraction(mountId, svg, plot, candidates, describe) {
    const mount = document.getElementById(mountId);
    const card = mount && mount.closest(".chart-card");
    if (!mount || !card) return;

    const tooltip = document.createElement("div");
    tooltip.className = "chart-tip";
    tooltip.setAttribute("role", "status");
    tooltip.setAttribute("aria-live", "polite");
    tooltip.setAttribute("aria-atomic", "true");
    tooltip.hidden = true;
    card.appendChild(tooltip);

    const focusDot = createSvgElement("circle", {
      class: "chart-focus-dot",
      r: 6,
      fill: COLORS.indigo,
      stroke: COLORS.paper,
      "stroke-width": 2.5,
      visibility: "hidden",
      "aria-hidden": "true"
    });
    svg.appendChild(focusDot);

    const overlay = createSvgElement("rect", {
      class: "chart-hit-area",
      x: plot.left,
      y: plot.top,
      width: plot.right - plot.left,
      height: plot.bottom - plot.top,
      fill: "transparent",
      "pointer-events": "all",
      "aria-hidden": "true"
    });
    svg.appendChild(overlay);

    function hideTooltip() {
      tooltip.hidden = true;
      focusDot.setAttribute("visibility", "hidden");
    }

    function updateFromPointer(event) {
      const matrix = svg.getScreenCTM();
      if (!matrix || candidates.length === 0) return;

      const pointer = svg.createSVGPoint();
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      const localPoint = pointer.matrixTransform(matrix.inverse());

      let nearest = candidates[0];
      let nearestDistance = Infinity;
      candidates.forEach((candidate) => {
        const dx = localPoint.x - candidate.x;
        const dy = localPoint.y - candidate.y;
        const distance = dx * dx + dy * dy;
        if (distance < nearestDistance) {
          nearest = candidate;
          nearestDistance = distance;
        }
      });

      focusDot.setAttribute("cx", String(nearest.x));
      focusDot.setAttribute("cy", String(nearest.y));
      focusDot.setAttribute("fill", nearest.color || COLORS.indigo);
      focusDot.setAttribute("visibility", "visible");
      tooltip.textContent = describe(nearest);
      tooltip.hidden = false;

      const cardRect = card.getBoundingClientRect();
      const inset = 8;
      const gap = 12;
      const tipWidth = tooltip.offsetWidth;
      const tipHeight = tooltip.offsetHeight;
      let left = event.clientX - cardRect.left + gap;
      let top = event.clientY - cardRect.top + gap;

      if (left + tipWidth + inset > card.clientWidth) {
        left = event.clientX - cardRect.left - tipWidth - gap;
      }
      if (top + tipHeight + inset > card.clientHeight) {
        top = event.clientY - cardRect.top - tipHeight - gap;
      }

      tooltip.style.left = `${Math.max(inset, left)}px`;
      tooltip.style.top = `${Math.max(inset, top)}px`;
    }

    overlay.addEventListener("pointermove", updateFromPointer);
    overlay.addEventListener("pointerdown", updateFromPointer);
    overlay.addEventListener("pointerleave", (event) => {
      /* A touch tap should leave its readout visible until the next tap. */
      if (event.pointerType !== "touch") hideTooltip();
    });
  }

  /**
   * Form a shape-preserving cubic path through ordered points. The harmonic
   * mean tangent keeps the plotted curve monotone between each pair of data
   * points, including at local maxima and minima.
   *
   * @param {{x:number,y:number}[]} points Monotonically increasing x values.
   * @returns {string} SVG path data, or an empty string for no points.
   */
  function smoothLinePath(points) {
    if (points.length === 0) return "";
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }

    const segmentWidths = [];
    const slopes = [];

    for (let index = 0; index < points.length - 1; index += 1) {
      const width = points[index + 1].x - points[index].x;
      segmentWidths.push(width);
      slopes.push((points[index + 1].y - points[index].y) / width);
    }

    const tangents = new Array(points.length);
    tangents[0] = slopes[0];
    tangents[tangents.length - 1] = slopes[slopes.length - 1];

    for (let index = 1; index < points.length - 1; index += 1) {
      const before = slopes[index - 1];
      const after = slopes[index];

      if (before === 0 || after === 0 || Math.sign(before) !== Math.sign(after)) {
        tangents[index] = 0;
      } else {
        const leftWidth = segmentWidths[index - 1];
        const rightWidth = segmentWidths[index];
        const weightLeft = 2 * rightWidth + leftWidth;
        const weightRight = rightWidth + 2 * leftWidth;

        tangents[index] =
          (weightLeft + weightRight) /
          (weightLeft / before + weightRight / after);
      }
    }

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let index = 0; index < points.length - 1; index += 1) {
      const start = points[index];
      const end = points[index + 1];
      const width = segmentWidths[index];
      const firstControlX = start.x + width / 3;
      const firstControlY = start.y + (tangents[index] * width) / 3;
      const secondControlX = end.x - width / 3;
      const secondControlY = end.y - (tangents[index + 1] * width) / 3;

      path +=
        ` C ${firstControlX} ${firstControlY}` +
        ` ${secondControlX} ${secondControlY}` +
        ` ${end.x} ${end.y}`;
    }

    return path;
  }

  /** Close a smoothed line against its horizontal baseline to form an area. */
  function areaUnderLinePath(points, baseline) {
    if (points.length === 0) return "";

    const first = points[0];
    const last = points[points.length - 1];
    const curve = smoothLinePath(points);

    return `M ${first.x} ${baseline} L ${first.x} ${first.y}` +
      curve.slice(curve.indexOf(" C")) +
      ` L ${last.x} ${baseline} Z`;
  }

  /** Append a stroked path, with no fill unless the caller requests one. */
  function appendPath(svg, pathData, color, options) {
    const settings = options || {};
    const path = createSvgElement("path", {
      d: pathData,
      fill: settings.fill || "none",
      "fill-opacity": settings.fillOpacity,
      stroke: color,
      "stroke-width": settings.strokeWidth === undefined
        ? 2.5
        : settings.strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "vector-effect": "non-scaling-stroke"
    });

    svg.appendChild(path);
    return path;
  }

  /* -----------------------------------------------------------------------
   * Population line and area chart
   * -------------------------------------------------------------------- */

  function renderPopulationChart() {
    const svg = createChartSvg(
      "population-chart",
      "Japan's population, 1920–2024",
      "Total population in millions. The series rises from 56.0 million in 1920 " +
        "to a 2010 peak of 128.1 million, then declines to 124.6 million in 2024.",
      VIEW.height
    );

    const plot = { left: 70, right: 677, top: 35, bottom: 291 };
    const x = (year) =>
      linearX(year, 1920, 2024, plot.left, plot.right);
    const y = (value) =>
      linearY(value, 50, 150, plot.top, plot.bottom);

    appendYGrid(
      svg,
      [50, 75, 100, 125, 150],
      y,
      (tick) => `${tick}M`,
      plot.left,
      plot.right,
      plot.left - 12,
      { fontSize: 10 }
    );

    appendAxisLine(svg, plot.left, plot.top, plot.left, plot.bottom);
    appendAxisLine(svg, plot.left, plot.bottom, plot.right, plot.bottom);

    const points = POPULATION.map((datum) => ({
      year: datum.year,
      value: datum.value,
      x: x(datum.year),
      y: y(datum.value)
    }));

    appendPath(
      svg,
      areaUnderLinePath(points, plot.bottom),
      COLORS.indigo,
      { fill: COLORS.indigo, fillOpacity: 0.08, strokeWidth: 0 }
    );

    appendPath(svg, smoothLinePath(points), COLORS.indigo, {
      strokeWidth: 3
    });

    /* The census / estimate series has twelve points; label every other one. */
    points.forEach((point, index) => {
      if (index % 2 === 0) {
        appendXTick(svg, point.x, plot.bottom, String(point.year));
      }
    });

    points.forEach((point) => {
      appendDataPoint(
        svg,
        point,
        COLORS.indigo,
        `${point.year}: ${formatOneDecimal(point.value)} million`,
        point.year === 2010 || point.year === 2024 ? 4.7 : 3
      );
    });

    const peak = points.find((point) => point.year === 2010);
    const latest = points.find((point) => point.year === 2024);

    if (peak) {
      appendText(
        svg,
        "Peak 128.1M — 2010",
        peak.x - 10,
        peak.y - 17,
        { anchor: "end", fill: COLORS.indigo, fontSize: 11, fontWeight: 650 }
      );
    }

    if (latest) {
      appendText(
        svg,
        "124.6M · 2024",
        latest.x - 8,
        latest.y + 19,
        { anchor: "end", fill: COLORS.indigo, fontSize: 10, fontWeight: 600 }
      );
    }

    mountChart("chart-population", svg);
    addLineChartInteraction(
      "chart-population",
      svg,
      plot,
      points.map((point) => ({ ...point, color: COLORS.indigo })),
      (point) => `${point.year}\n${formatOneDecimal(point.value)} million`
    );
  }

  /* -----------------------------------------------------------------------
   * Birth and death line chart
   * -------------------------------------------------------------------- */

  /**
   * Find the plotted intersection of two linearly joined series. This uses
   * only adjacent supplied values, rather than adding an annual data point.
   */
  function findSeriesIntersection(rows, firstKey, secondKey) {
    for (let index = 0; index < rows.length - 1; index += 1) {
      const first = rows[index];
      const second = rows[index + 1];
      const gapStart = first[firstKey] - first[secondKey];
      const gapEnd = second[firstKey] - second[secondKey];

      if (gapStart === 0) {
        return {
          year: first.year,
          value: first[firstKey]
        };
      }

      if (gapStart * gapEnd <= 0) {
        const fraction = gapStart / (gapStart - gapEnd);
        const year = first.year + fraction * (second.year - first.year);
        const value =
          first[firstKey] + fraction * (second[firstKey] - first[firstKey]);

        return { year, value };
      }
    }

    return null;
  }

  function renderBirthsDeathsChart() {
    const svg = createChartSvg(
      "births-deaths-chart",
      "Annual births and deaths in Japan, 1970–2024",
      "Births and deaths in thousands. Births fall from 1,934 thousand in 1970 " +
        "to 721 thousand in 2024. Deaths rise from 713 thousand to 1,618 " +
        "thousand. The supplied series show deaths overtaking births around 2007.",
      VIEW.height
    );

    const plot = { left: 72, right: 535, top: 38, bottom: 286 };
    const x = (year) =>
      linearX(year, 1970, 2024, plot.left, plot.right);
    const y = (value) =>
      linearY(value, 0, 2200, plot.top, plot.bottom);

    appendYGrid(
      svg,
      [0, 500, 1000, 1500, 2000],
      y,
      (tick) => formatInteger(tick),
      plot.left,
      plot.right,
      plot.left - 11,
      { fontSize: 10 }
    );

    appendAxisLine(svg, plot.left, plot.top, plot.left, plot.bottom);
    appendAxisLine(svg, plot.left, plot.bottom, plot.right, plot.bottom);

    const birthPoints = BIRTHS_DEATHS.map((datum) => ({
      ...datum,
      x: x(datum.year),
      y: y(datum.births)
    }));

    const deathPoints = BIRTHS_DEATHS.map((datum) => ({
      ...datum,
      x: x(datum.year),
      y: y(datum.deaths)
    }));

    /* Births use sage and deaths use vermillion throughout the SVG. */
    appendPath(svg, smoothLinePath(birthPoints), COLORS.sage, {
      strokeWidth: 3
    });
    appendPath(svg, smoothLinePath(deathPoints), COLORS.vermillion, {
      strokeWidth: 3
    });

    [1970, 1980, 1990, 2000, 2010, 2020, 2024].forEach((year) => {
      appendXTick(svg, x(year), plot.bottom, String(year));
    });

    BIRTHS_DEATHS.forEach((datum, index) => {
      appendDataPoint(
        svg,
        birthPoints[index],
        COLORS.sage,
        `${datum.year}: ${formatInteger(datum.births)} thousand births`,
        datum.year === 2024 ? 4.1 : 3
      );
      appendDataPoint(
        svg,
        deathPoints[index],
        COLORS.vermillion,
        `${datum.year}: ${formatInteger(datum.deaths)} thousand deaths`,
        datum.year === 2024 ? 4.1 : 3
      );
    });

    const birthsEnd = birthPoints[birthPoints.length - 1];
    const deathsEnd = deathPoints[deathPoints.length - 1];

    appendText(
      svg,
      "Births 721k",
      birthsEnd.x + 11,
      birthsEnd.y + 4,
      { fill: COLORS.sage, fontSize: 11, fontWeight: 650 }
    );

    appendText(
      svg,
      "Deaths 1,618k",
      deathsEnd.x + 11,
      deathsEnd.y + 4,
      { fill: COLORS.vermillion, fontSize: 11, fontWeight: 650 }
    );

    const crossing = findSeriesIntersection(
      BIRTHS_DEATHS,
      "births",
      "deaths"
    );

    if (crossing) {
      const crossingX = x(crossing.year);
      const crossingY = y(crossing.value);
      const annotationY = Math.min(plot.bottom - 24, crossingY + 54);

      svg.appendChild(
        createSvgElement("line", {
          x1: crossingX,
          y1: crossingY + 5,
          x2: crossingX,
          y2: annotationY - 7,
          stroke: COLORS.axis,
          "stroke-width": 1,
          "stroke-dasharray": "3 3",
          "aria-hidden": "true"
        })
      );

      appendDataPoint(
        svg,
        { x: crossingX, y: crossingY },
        COLORS.vermillion,
        "The plotted births and deaths series cross around 2007",
        4
      );

      appendText(
        svg,
        "2007: deaths overtake births",
        crossingX + 8,
        annotationY,
        { fill: COLORS.text, fontSize: 10, fontWeight: 600 }
      );
    }

    mountChart("chart-births-deaths", svg);
    updateLegendSwatches("chart-births-deaths", [COLORS.sage, COLORS.vermillion]);
    addLineChartInteraction(
      "chart-births-deaths",
      svg,
      plot,
      [
        ...birthPoints.map((point) => ({ ...point, color: COLORS.sage })),
        ...deathPoints.map((point) => ({ ...point, color: COLORS.vermillion }))
      ],
      (point) => `${point.year}\nBirths ${formatInteger(point.births)} thousand` +
        `\nDeaths ${formatInteger(point.deaths)} thousand`
    );
  }

  /* -----------------------------------------------------------------------
   * Age composition: stacked 100 percent bars and era controls
   * -------------------------------------------------------------------- */

  const AGE_SERIES = Object.freeze([
    Object.freeze({ key: "young", color: COLORS.sage, label: "Ages 0–14" }),
    Object.freeze({ key: "working", color: COLORS.indigo, label: "Ages 15–64" }),
    Object.freeze({ key: "old", color: COLORS.vermillion, label: "Ages 65+" })
  ]);

  /** Add a single stacked bar row, preserving each source percentage. */
  function appendAgeBar(svg, datum, index, layout) {
    const group = createSvgElement("g", {
      class: "age-row",
      "data-era": datum.year,
      role: "group",
      "aria-label": `${datum.year}: ${formatPercent(datum.young)} percent aged 0 to 14, ` +
        `${formatPercent(datum.working)} percent aged 15 to 64, ` +
        `${formatPercent(datum.old)} percent aged 65 and older`
    });

    const rowY = layout.top + index * layout.rowStep;
    const barY = rowY + 1;
    const textY = barY + layout.barHeight / 2 + 4;
    let cursorX = layout.barLeft;

    appendText(group, String(datum.year), layout.labelX, textY, {
      anchor: "end",
      fill: COLORS.text,
      fontSize: 11,
      fontWeight: 600
    });

    AGE_SERIES.forEach((series) => {
      const share = datum[series.key];
      const segmentWidth = (share / 100) * layout.barWidth;

      const segment = createSvgElement("rect", {
        class: "age-segment",
        x: layout.barLeft,
        y: barY,
        width: segmentWidth,
        height: layout.barHeight,
        fill: series.color,
        "aria-hidden": "true"
      });
      segment.style.setProperty("--bar-origin", `${layout.barLeft}px`);
      segment.style.setProperty("--segment-x", `${cursorX}px`);
      segment.style.setProperty("--segment-width", `${segmentWidth}px`);
      group.appendChild(segment);

      if (share >= 10) {
        const label = appendText(
          group,
          `${formatPercent(share)}%`,
          cursorX + segmentWidth / 2,
          textY,
          {
            anchor: "middle",
            fill: COLORS.white,
            fontSize: 10,
            fontWeight: 650
          }
        );
        label.classList.add("age-segment-label");
      }

      cursorX += segmentWidth;
    });

    group.appendChild(
      createSvgElement("rect", {
        class: "age-row-outline",
        x: layout.barLeft - 2,
        y: barY - 3,
        width: layout.barWidth + 4,
        height: layout.barHeight + 6,
        rx: 1,
        fill: "none",
        stroke: "none",
        "stroke-width": 2.5,
        "pointer-events": "none",
        "aria-hidden": "true"
      })
    );

    svg.appendChild(group);
    return group;
  }

  /** Mark one era as selected and synchronise every associated chip. */
  function selectAgeEra(svg, chips, era) {
    const knownEra = AGE_SHARES.some((datum) => String(datum.year) === era);
    if (!knownEra) return;

    svg.querySelectorAll(".age-row[data-era]").forEach((row) => {
      const active = row.getAttribute("data-era") === era;
      const outline = row.querySelector(".age-row-outline");

      row.classList.toggle("highlight", active);
      row.classList.toggle("dim", !active);

      if (outline) {
        outline.setAttribute("stroke", active ? COLORS.indigo : "none");
      }
    });

    chips.forEach((chip) => {
      const active = chip.getAttribute("data-era") === era;
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function wireAgeEraControls(svg) {
    const chips = Array.from(document.querySelectorAll(".chip[data-era]"));

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        selectAgeEra(svg, chips, chip.getAttribute("data-era"));
      });
    });

    selectAgeEra(svg, chips, "2024");
  }

  function renderAgeChart() {
    const svg = createChartSvg(
      "age-chart",
      "Japan's population by age group",
      "Five stacked bars show the population shares aged 0 to 14, 15 to 64, " +
        "and 65 or older in 1970, 1990, 2010, 2020, and 2024. Each bar totals " +
        "100 percent. Select an era button to highlight its bar.",
      VIEW.height
    );

    const layout = {
      labelX: 99,
      barLeft: 120,
      barWidth: 566,
      top: 40,
      rowStep: 53,
      barHeight: 31
    };

    appendText(svg, "0%", layout.barLeft, 24, {
      fill: COLORS.text,
      fontSize: 9
    });
    appendText(svg, "100%", layout.barLeft + layout.barWidth, 24, {
      anchor: "end",
      fill: COLORS.text,
      fontSize: 9
    });

    AGE_SHARES.forEach((datum, index) => {
      appendAgeBar(svg, datum, index, layout);
    });

    const baseline = layout.top + (AGE_SHARES.length - 1) * layout.rowStep +
      layout.barHeight + 10;
    appendAxisLine(svg, layout.barLeft, baseline, layout.barLeft + layout.barWidth, baseline);

    AGE_SERIES.forEach((series) => {
      const total = AGE_SHARES.reduce((sum, datum) => sum + datum[series.key], 0);
      if (total < 0) {
        throw new Error("Age chart shares must be non-negative.");
      }
    });

    mountChart("chart-age", svg);
    updateLegendSwatches("chart-age", AGE_SERIES.map((series) => series.color));
    wireAgeEraControls(svg);
    svg.classList.add("age-chart");

    const ageCard = svg.closest(".chart-card");
    const reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window) || !ageCard) {
      if (ageCard) ageCard.classList.add("in");
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        ageCard.classList.add("in");
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(ageCard);
  }

  /* -----------------------------------------------------------------------
   * Life expectancy line chart
   * -------------------------------------------------------------------- */

  function renderLifeChart() {
    const svg = createChartSvg(
      "life-chart",
      "Life expectancy in Japan, 1960–2023",
      "Overall life expectancy at birth rises from 68.0 years in 1960 to 84.6 " +
        "years in 2020, followed by 84.0 years in 2023. A note marks Japan's " +
        "longstanding position among the world's highest life expectancies.",
      VIEW.height
    );

    const plot = { left: 72, right: 674, top: 42, bottom: 286 };
    const x = (year) =>
      linearX(year, 1960, 2023, plot.left, plot.right);
    const y = (value) =>
      linearY(value, 60, 90, plot.top, plot.bottom);

    appendYGrid(
      svg,
      [60, 65, 70, 75, 80, 85, 90],
      y,
      (tick) => String(tick),
      plot.left,
      plot.right,
      plot.left - 12,
      { fontSize: 10 }
    );

    appendAxisLine(svg, plot.left, plot.top, plot.left, plot.bottom);
    appendAxisLine(svg, plot.left, plot.bottom, plot.right, plot.bottom);

    const points = LIFE.map((datum) => ({
      ...datum,
      x: x(datum.year),
      y: y(datum.value)
    }));

    /* The narrow translucent band highlights the supplied end-of-series note. */
    const bandWidth = 152;
    const bandHeight = 31;
    const bandX = plot.right - bandWidth;
    const bandY = 52;

    svg.appendChild(
      createSvgElement("rect", {
        x: bandX,
        y: bandY,
        width: bandWidth,
        height: bandHeight,
        rx: 2,
        fill: COLORS.sage,
        "fill-opacity": 0.13,
        "aria-hidden": "true"
      })
    );

    appendText(svg, "World's highest for four decades", bandX + bandWidth / 2, bandY + 20, {
      anchor: "middle",
      fill: COLORS.indigo,
      fontSize: 9,
      fontWeight: 600
    });

    appendPath(svg, smoothLinePath(points), COLORS.indigo, {
      strokeWidth: 3
    });

    [1960, 1970, 1980, 1990, 2000, 2010, 2020, 2023].forEach((year) => {
      appendXTick(svg, x(year), plot.bottom, String(year));
    });

    points.forEach((point) => {
      appendDataPoint(
        svg,
        point,
        COLORS.indigo,
        `${point.year}: ${formatOneDecimal(point.value)} years`,
        point.year === 2023 ? 4.5 : 3
      );
    });

    const latest = points[points.length - 1];
    appendText(
      svg,
      "84.0 years",
      latest.x - 9,
      latest.y + 21,
      { anchor: "end", fill: COLORS.indigo, fontSize: 10, fontWeight: 600 }
    );

    mountChart("chart-life", svg);
  }

  /* -----------------------------------------------------------------------
   * GDP sector donut chart
   * -------------------------------------------------------------------- */

  const SECTOR_COLORS = Object.freeze({
    Services: COLORS.indigo,
    Industry: COLORS.vermillion,
    Agriculture: COLORS.gold
  });

  /** Draw a circle segment as a round-independent SVG stroke dash. */
  function appendDonutSegment(svg, centerX, centerY, radius, circumference, datum, offset) {
    const totalLength = (datum.value / 100) * circumference;
    const visibleLength = Math.max(0, totalLength - 1.2);
    const hiddenLength = circumference - visibleLength;

    const segment = createSvgElement("circle", {
      cx: centerX,
      cy: centerY,
      r: radius,
      fill: "none",
      stroke: SECTOR_COLORS[datum.name],
      "stroke-width": 38,
      "stroke-dasharray": `${visibleLength} ${hiddenLength}`,
      "stroke-dashoffset": -offset,
      transform: `rotate(-90 ${centerX} ${centerY})`,
      "aria-hidden": "true"
    });

    svg.appendChild(segment);
    return totalLength;
  }

  function renderSectorsChart() {
    const svg = createChartSvg(
      "sectors-chart",
      "Japan GDP by sector",
      "A donut chart shows services at 70 percent, industry at 29 percent, " +
        "and agriculture at 1 percent. The segments total 100 percent.",
      VIEW.height
    );

    const centerX = 360;
    const centerY = 143;
    const radius = 83;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    SECTORS.forEach((datum) => {
      offset += appendDonutSegment(
        svg,
        centerX,
        centerY,
        radius,
        circumference,
        datum,
        offset
      );
    });

    appendText(svg, "GDP by sector", centerX, centerY + 5, {
      anchor: "middle",
      fill: COLORS.indigo,
      fontSize: 13,
      fontWeight: 600
    });

    const legend = {
      startX: 150,
      columnWidth: 210,
      y: 280
    };

    SECTORS.forEach((datum, index) => {
      const itemX = legend.startX + index * legend.columnWidth;
      const color = SECTOR_COLORS[datum.name];

      svg.appendChild(
        createSvgElement("rect", {
          x: itemX,
          y: legend.y - 10,
          width: 9,
          height: 9,
          rx: 1,
          fill: color,
          "aria-hidden": "true"
        })
      );

      appendText(svg, datum.name, itemX + 16, legend.y, {
        fill: COLORS.text,
        fontSize: 11
      });
      appendText(svg, `${formatInteger(datum.value)}%`, itemX + 16, legend.y + 22, {
        fill: color,
        fontSize: 13,
        fontWeight: 650
      });
    });

    mountChart("chart-sectors", svg);
  }

  /* -----------------------------------------------------------------------
   * Prefecture population comparison bars
   * -------------------------------------------------------------------- */

  function renderPrefectureChart() {
    const svg = createChartSvg(
      "prefecture-chart",
      "Largest prefectures by population, 2020",
      "Horizontal bars compare the populations of ten prefectures in thousands. " +
        "Tokyo is largest at 14,048 thousand, followed by Kanagawa and Osaka.",
      VIEW.barsHeight
    );

    const plot = {
      left: 112,
      right: 590,
      top: 17,
      rowStep: 26,
      barHeight: 15
    };
    const maximum = 15000;
    const barWidth = (value) => (value / maximum) * (plot.right - plot.left);

    [0, 5000, 10000, 15000].forEach((tick) => {
      const tickX = plot.left + (tick / maximum) * (plot.right - plot.left);
      svg.appendChild(
        createSvgElement("line", {
          class: "grid-line",
          x1: tickX,
          x2: tickX,
          y1: plot.top - 3,
          y2: plot.top + (PREFECTURES.length - 1) * plot.rowStep + plot.barHeight,
          stroke: COLORS.grid,
          "stroke-width": 1,
          "aria-hidden": "true"
        })
      );
      appendText(svg, tick === 0 ? "0" : `${tick / 1000}M`, tickX, 293, {
        anchor: "middle",
        fill: COLORS.text,
        fontSize: 9
      });
    });

    PREFECTURES.forEach((datum, index) => {
      const y = plot.top + index * plot.rowStep;
      const width = barWidth(datum.population);
      const color = datum.name === "Tokyo" ? COLORS.vermillion : COLORS.indigo;

      appendText(svg, datum.name, plot.left - 10, y + 12, {
        anchor: "end",
        fill: datum.name === "Tokyo" ? COLORS.vermillion : COLORS.text,
        fontSize: 10,
        fontWeight: datum.name === "Tokyo" ? 650 : 400
      });

      svg.appendChild(
        createSvgElement("rect", {
          x: plot.left,
          y,
          width,
          height: plot.barHeight,
          rx: 1,
          fill: color,
          "aria-hidden": "true"
        })
      );

      appendText(svg, formatInteger(datum.population), plot.right + 12, y + 12, {
        fill: color,
        fontSize: 10,
        fontWeight: 600
      });

      const description =
        `${datum.name}: ${formatInteger(datum.population)} thousand residents`;
      const bar = createSvgElement("rect", {
        x: plot.left,
        y,
        width,
        height: plot.barHeight,
        fill: "transparent",
        tabindex: 0,
        focusable: "true",
        role: "img",
        "aria-label": description
      });
      bar.appendChild(createSvgElement("title", {}, description));
      svg.appendChild(bar);
    });

    appendAxisLine(svg, plot.left, 275, plot.right, 275);
    mountChart("chart-pref", svg);
  }

  /* -----------------------------------------------------------------------
   * Accessible table sorting
   * -------------------------------------------------------------------- */

  /**
   * Parse a visible numeric cell such as "14,048" or "11.14%" into a number.
   * Sorting deliberately reads displayed text so it follows what readers see.
   */
  function parseNumericCell(cell) {
    const normalized = cell.textContent.replace(/[^\d.+-]/g, "");
    const value = Number(normalized);
    return Number.isFinite(value) ? value : 0;
  }

  /** Return the visible header column associated with the active sort key. */
  function getSortColumn(table, sortKey) {
    return Array.from(table.querySelectorAll("thead th[data-sort]")).findIndex(
      (header) => header.getAttribute("data-sort") === sortKey
    );
  }

  /** Build a sortable row value from its rendered cells. */
  function getRowSortValue(row, columnIndex, sortKey) {
    const cell = row.cells[columnIndex];
    if (!cell) return sortKey === "name" ? "" : 0;

    if (sortKey === "name") {
      return cell.textContent.trim().toLocaleLowerCase("en-US");
    }

    return parseNumericCell(cell);
  }

  /** Update the icon and ARIA sort value on each table header. */
  function updateTableSortHeaders(table, sortKey, direction) {
    table.querySelectorAll("thead th[data-sort]").forEach((header) => {
      const active = header.getAttribute("data-sort") === sortKey;
      const icon = header.querySelector(".sort-icon");

      header.setAttribute("aria-sort", active ? direction : "none");

      if (icon) {
        icon.textContent = active
          ? direction === "ascending" ? "↑" : "↓"
          : "↕";
      }
    });
  }

  /**
   * Attach sort controls to a table with data-sort attributes on its headers.
   * Name and population are the primary page sorts; numeric columns remain
   * sortable by the same visible-cell parsing rule.
   */
  function wirePrefectureTable() {
    const table = document.getElementById("pref-table");
    if (!table) return;

    const initialHeader = table.querySelector(
      'thead th[data-sort][aria-sort="ascending"], ' +
      'thead th[data-sort][aria-sort="descending"]'
    );

    let sortKey = initialHeader ? initialHeader.getAttribute("data-sort") : "population";
    let direction = initialHeader
      ? initialHeader.getAttribute("aria-sort")
      : "descending";

    table.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const header = target && target.closest("th[data-sort]");
      if (!header || !table.contains(header)) return;

      const nextKey = header.getAttribute("data-sort");
      if (!nextKey) return;

      if (nextKey === sortKey) {
        direction = direction === "ascending" ? "descending" : "ascending";
      } else {
        sortKey = nextKey;
        direction = nextKey === "name" ? "ascending" : "descending";
      }

      sortKey = nextKey;
      const columnIndex = getSortColumn(table, sortKey);
      const body = table.tBodies[0];
      if (!body || columnIndex < 0) return;

      const rows = Array.from(body.rows);
      const multiplier = direction === "ascending" ? 1 : -1;

      rows.sort((firstRow, secondRow) => {
        const firstValue = getRowSortValue(firstRow, columnIndex, sortKey);
        const secondValue = getRowSortValue(secondRow, columnIndex, sortKey);
        const comparison =
          typeof firstValue === "string"
            ? firstValue.localeCompare(secondValue, "en-US")
            : firstValue - secondValue;

        return comparison * multiplier;
      });

      rows.forEach((row) => body.appendChild(row));
      updateTableSortHeaders(table, sortKey, direction);
    });
  }

  /* -----------------------------------------------------------------------
   * Dataset validation and startup
   * -------------------------------------------------------------------- */

  /**
   * Guard the two explicitly compositional series against accidental edits.
   * This check does not change or derive any displayed observations.
   */
  function validateCompositionalData() {
    const ageRowsValid = AGE_SHARES.every((datum) => {
      const sum = datum.young + datum.working + datum.old;
      return Math.abs(sum - 100) < 0.001;
    });
    const sectorTotal = SECTORS.reduce((sum, datum) => sum + datum.value, 0);

    if (!ageRowsValid || sectorTotal !== 100) {
      throw new Error("The supplied percentage shares must total 100.");
    }
  }

  /** Run one renderer without preventing unrelated charts from mounting. */
  function renderSafely(render) {
    try {
      render();
    } catch (error) {
      console.error("Japan in Numbers chart could not be rendered:", error);
    }
  }

  /** Render the atlas figures and wire its local controls. */
  function initializeCharts() {
    renderSafely(validateCompositionalData);
    renderSafely(renderPopulationChart);
    renderSafely(renderBirthsDeathsChart);
    renderSafely(renderAgeChart);
    renderSafely(renderLifeChart);
    renderSafely(renderSectorsChart);
    renderSafely(renderPrefectureChart);
    renderSafely(wirePrefectureTable);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCharts, { once: true });
  } else {
    initializeCharts();
  }
})();
