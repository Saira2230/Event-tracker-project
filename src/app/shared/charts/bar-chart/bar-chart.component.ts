import { AfterViewInit, Component, EventEmitter, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Input , ViewChild, ElementRef} from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-bar-chart',
  imports: [],
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.scss'
})
export class BarChartComponent implements AfterViewInit, OnChanges{
@Input() chartData: { event: string; registered: number; attended: number; completed: number }[] = [];
@Input() title: string = 'Event-wise Participation';
@ViewChild('chart', { static: true }) chartContainer!: ElementRef;
@Output() barClick = new EventEmitter<string>();

ngAfterViewInit(): void {
  this.createChart();
}
ngOnChanges(changes: SimpleChanges) {
  if (changes['chartData']) {
    this.createChart();
  }
}
private createChart(): void {
  const element = this.chartContainer.nativeElement;
  d3.select(element).select('svg').remove();  // Clear existing chart

  const margin = { top: 40, right: 10, bottom: 70, left: 60 };
  const width = 600 - margin.left - margin.right;
  const height = 400 - margin.top - margin.bottom;

  const svg = d3.select(element)
    .append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  // Subgroups (stack keys)
  const subgroups = ['registered', 'attended', 'completed'];

  // Groups (X axis categories)
  const groups = this.chartData.map(d => d.event);

  // X scale
  const x = d3.scaleBand()
    .domain(groups)
    .range([0, width])
    .padding(0.2);
  svg.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll('text')
    .attr('transform', 'rotate(-45)')
    .style('text-anchor', 'end');

  // Y scale
  const maxY = d3.max(this.chartData, d =>
    d.registered + d.attended + d.completed
  ) || 1;
  const y = d3.scaleLinear()
    .domain([0, maxY])
    .range([height, 0]);
  svg.append('g').call(d3.axisLeft(y).tickValues(d3.range(1, maxY + 1)) .tickFormat(d3.format('d')));

  // Color scale
  const color = d3.scaleOrdinal()
    .domain(subgroups)
    .range(['#4287f5', '#f5a142', '#42f554']); // blue, orange, green

  // Stack the data per subgroup
  const stackedData = d3.stack()
    .keys(subgroups)
    (this.chartData as any);
console.log('Stacked data:', stackedData);

  // Draw bars
  svg.append('g')
    .selectAll('g')
    .data(stackedData)
    .enter()
    .append('g')
    .attr('fill', d => color(d.key) as string)
    .selectAll('rect')
    .data(d => d)
    .enter()
    .append('rect')
    .attr('x', (d: any) => x(d.data.event)!)
    .attr('y', (d: any) => y(d[1]))
    .attr('height', (d: any) => y(d[0]) - y(d[1]))
    .attr('width', x.bandwidth())
  .style('cursor', 'pointer')           // Optional: visual pointer cursor on hover
  .on('click', (event: any, d: any) => {  // Add this click handler
    const eventName = d.data.event;        // Get the event name (label)
    this.barClick.emit(eventName);          // Emit event to parent
  }
  );
    

  // Add chart title
  svg.append('text')
    .attr('x', width / 2)
    .attr('y', -15)
    .attr('text-anchor', 'middle')
    .style('font-size', '18px')
    .text(this.title);

  // Optional: Add legend
  const legend = svg.append('g')
    .attr('transform', `translate(${width - 100}, 0)`);

  subgroups.forEach((key, i) => {
    const legendRow = legend.append('g')
      .attr('transform', `translate(0, ${i * 20})`);
    legendRow.append('rect')
      .attr('width', 15)
      .attr('height', 15)
      .attr('fill', color(key) as string);
    legendRow.append('text')
      .attr('x', 20)
      .attr('y', 12)
      .text(key.charAt(0).toUpperCase() + key.slice(1));
  });
}

}
