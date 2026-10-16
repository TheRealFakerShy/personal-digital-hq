export const citySources = {
  nea:"https://www.haze.gov.sg/",
  definitions:"https://www.nea.gov.sg/our-services/pollution-control/air-pollution/faqs",
  beijing:"https://sthjj.beijing.gov.cn/bjhrb/index/xxgk69/zfxxgk43/fdzdgknr2/ywdt28/xwfb/543502462/index.html",
};
// Two published annual observations, not an interpolated time series.
export const beijingAnnual = [{year:2013,value:89.5},{year:2024,value:30.5}];
export const annualReduction = (1-beijingAnnual[1].value/beijingAnnual[0].value)*100;
