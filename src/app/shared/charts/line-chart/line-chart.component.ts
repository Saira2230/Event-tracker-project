import { Component,AfterViewInit, ViewChild, ElementRef,Input, OnChanges, SimpleChanges, Output , EventEmitter} from '@angular/core';
import * as d3 from 'd3';

@Component({
  standalone: true,
  selector: 'app-line-chart',
  imports: [],
  templateUrl: './line-chart.component.html',
  styleUrl: './line-chart.component.scss'
})
export class LineChartComponent implements AfterViewInit, OnChanges{
  @ViewChild('chart') chartContainer!: ElementRef;

  @Input() chartData: { month: string; attended: number; completed: number }[] = [];
  @Input() title: string = 'Attendance Summary';
  @Output() segmentClick = new EventEmitter<{ month: string, status: string }>();

  private svg: any;
  private margin = { top: 20, right: 30, bottom: 30, left: 40 };
  private width = 600;
  private height = 300;

  ngAfterViewInit() {
    this.createChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['chartData'] && this.chartContainer) {
      this.createChart();
    }
  }

  private createChart(): void {
    const container = this.chartContainer.nativeElement;
    d3.select(container).selectAll('*').remove();

    this.svg = d3
      .select(container)
      .append('svg')
      .attr('width', this.width + this.margin.left + this.margin.right)
      .attr('height', this.height + this.margin.top + this.margin.bottom)
      .append('g')
      .attr('transform', `translate(${this.margin.left},${this.margin.top})`);

    const x = d3
      .scalePoint()
      .domain(this.chartData.map(d => d.month))
      .range([0, this.width]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(this.chartData, d => Math.max(d.attended, d.completed))!])
      .nice()
      .range([this.height, 0]);

    const lineAttended = d3
      .line<{ month: string; attended: number; completed: number }>()
      .x(d => x(d.month)!)
      .y(d => y(d.attended));

    const lineCompleted = d3
      .line<{ month: string; attended: number; completed: number }>()
      .x(d => x(d.month)!)
      .y(d => y(d.completed));

    // X Axis
    this.svg
      .append('g')
      .attr('transform', `translate(0,${this.height})`)
      .call(d3.axisBottom(x));

    // Y Axis
    this.svg.append('g').call(d3.axisLeft(y));

    // Attended Line
    this.svg
      .append('path')
      .datum(this.chartData)
      .attr('fill', 'none')
      .attr('stroke', 'steelblue')
      .attr('stroke-width', 2)
      .attr('d', lineAttended);

    // Completed Line
    this.svg
      .append('path')
      .datum(this.chartData)
      .attr('fill', 'none')
      .attr('stroke', 'orange')
      .attr('stroke-width', 2)
      .attr('d', lineCompleted);

      // Add dots for "attended" line
this.svg.selectAll('.dot-attended')
  .data(this.chartData)
  .enter()
  .append('circle')
  .attr('class', 'dot-attended')
  .attr('cx', (d: { month: string; attended: number; completed: number }) => x(d.month)!)
  .attr('cy', (d: { month: string; attended: number; completed: number }) => y(d.attended))
  .attr('r', 6)
  .attr('fill', 'steelblue')
  .style('cursor', 'pointer')
  .on('click', (_event: any, d: any) => {
    this.segmentClick.emit({ month: d.month, status: 'attended' });
  });

// Add dots for "completed" line
this.svg.selectAll('.dot-completed')
  .data(this.chartData)
  .enter()
  .append('circle')
  .attr('class', 'dot-completed')
  .attr('cx', (d: { month: string; attended: number; completed: number }) => x(d.month)!)
  .attr('cy', (d: { month: string; attended: number; completed: number }) => y(d.completed))
  .attr('r', 6)
  .attr('fill', 'orange')
  .style('cursor', 'pointer')
  .on('click', (_event: any, d: any) => {
    this.segmentClick.emit({ month: d.month, status: 'completed' });
  });


    // Title
    this.svg
      .append('text')
      .attr('x', this.width / 2)
      .attr('y', -5)
      .attr('text-anchor', 'middle')
      .style('font-size', '16px')
      .text(this.title);

      
  }


}
