import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnChanges, ViewChild , ElementRef, Input, SimpleChanges, Output, EventEmitter} from '@angular/core';
import * as d3 from 'd3';

@Component({
  standalone: true,
  selector: 'app-donut-chart',
  imports: [CommonModule],
  templateUrl: './donut-chart.component.html',
  styleUrls: ['./donut-chart.component.scss']
})
export class DonutChartComponent implements AfterViewInit, OnChanges{
@ViewChild('chart') private chartContainer!: ElementRef;

@Input() chartData: {label: string; value: number}[]=[];

@Input() title:string = 'Donut chart';

@Output() segmentClick = new EventEmitter<string>();

private svg: any;

ngAfterViewInit(): void {
  this.createChart();
}
ngOnChanges(changes: SimpleChanges): void {
  if(changes['chartData'] && this.chartContainer){
    this.createChart();
  }
}
private createChart():void{
  const container = this.chartContainer.nativeElement;
  d3.select(container).selectAll('*').remove();

  const width = 300;
  const height = 300;
  const radius = Math.min(width, height)/2;

  const svg = d3
  .select(container)
  .append('svg')
  .attr('width',width)
  .attr('height', height)
  .append('g')
  .attr('transform', `translate(${width/2}, ${height/2})`);

  const color = d3.scaleOrdinal(d3.schemeCategory10);

  const pie = d3
  .pie<{label: string; value: number}>()
  .value((d) =>d.value);

  const arc = d3.arc<d3.PieArcDatum<{ label: string; value: number }>>()
      .innerRadius(radius * 0.5)
      .outerRadius(radius);

     const arcs = svg.selectAll('.arc')
      .data(pie(this.chartData))
      .enter()
      .append('g')
      .attr('class', 'arc'); 
      
       arcs
      .append('path')
      .attr('d', arc)
      .attr('fill', (d, i) => color(i.toString()))
      .on('click', (event: any,d: any) => {
        this.segmentClick.emit(d.data.label);
      });

       arcs
      .append('text')
      .attr('transform', (d) => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .text((d) => d.data.label);

      this.svg = svg;
}

}
