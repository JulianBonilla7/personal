export interface ExperienceEntry {
  id: string;
  role: string;
  companyName: string;
  companyURL: string;
  startDate: string;
  endDate: string;
  description: string;
}

const experience: ExperienceEntry[] = [
  {
    id: "globant",
    role: "jobs.webui",
    companyName: "Globant",
    companyURL: "https://www.globant.com",
    startDate: "04/2021",
    endDate: "",
    description: "jobs.globant",
  },
  {
    id: "everfi",
    role: "jobs.front",
    companyName: "EverFi",
    companyURL: "https://everfi.com/",
    startDate: "06/2018",
    endDate: "11/2021",
    description: "jobs.everfi",
  },
  {
    id: "cartago",
    role: "jobs.js",
    companyName: "Cartago Software",
    companyURL: "https://cartago.com/",
    startDate: "11/2018",
    endDate: "11/2019",
    description: "jobs.cartago",
  },
  {
    id: "victory",
    role: "jobs.js",
    companyName: "Victory Productions",
    companyURL: "https://victoryprd.com/",
    startDate: "08/2017",
    endDate: "03/2018",
    description: "jobs.victory",
  },
  {
    id: "swapps",
    role: "jobs.front",
    companyName: "Swapps",
    companyURL: "https://swapps.com/",
    startDate: "03/2016",
    endDate: "07/2017",
    description: "jobs.swapps",
  },
];

export default experience;
