export interface SkillItem {
  key: string;
  icon: string | [string, string];
  type?: "fa" | "devicon";
}

export interface SkillCategory {
  id: string;
  level: string;
  items: SkillItem[];
}

const skills: SkillCategory[] = [
  {
    id: "daily",
    level: "daily",
    items: [
      {
        key: "js",
        icon: "devicon-javascript-plain",
      },
      {
        key: "html5",
        icon: "devicon-html5-plain-wordmark",
      },
      {
        key: "css",
        icon: "devicon-css3-plain-wordmark",
      },
      {
        key: "sass",
        icon: "devicon-sass-original",
      },
      {
        key: "git",
        icon: "devicon-git-plain",
      },
      {
        key: "jira",
        icon: ["fab", "jira"],
        type: "fa",
      },
      {
        key: "backbone",
        icon: "devicon-backbonejs-plain",
      },
      {
        key: "vscode",
        icon: "devicon-visualstudio-plain",
      },
      {
        key: "handlebars",
        icon: "devicon-handlebars-plain",
      },
      {
        key: "yarn",
        icon: "devicon-yarn-plain",
      },
    ],
  },
  {
    id: "frequent",
    level: "frequent",
    items: [
      { key: "npm", icon: "devicon-npm-original-wordmark" },
      { key: "angularjs", icon: "devicon-angularjs-plain" },
      { key: "django", icon: "devicon-django-line" },
      { key: "python", icon: "devicon-python-plain" },
      { key: "bootstrap", icon: "devicon-bootstrap-plain" },
      { key: "firefox", icon: "devicon-firefox-plain" },
      { key: "gulp", icon: "devicon-gulp-plain" },
      { key: "linux", icon: "devicon-linux-plain" },
      { key: "wordpress", icon: "devicon-wordpress-plain" },
    ],
  },
  {
    id: "basic",
    level: "basic",
    items: [
      { key: "go", icon: "devicon-go-plain" },
      { key: "react", icon: "devicon-react-original" },
      { key: "vue", icon: "devicon-vuejs-plain" },
      { key: "node", icon: "devicon-nodejs-plain" },
      { key: "mongodb", icon: "devicon-mongodb-plain" },
      { key: "postgres", icon: "devicon-postgresql-plain" },
      { key: "photoshop", icon: "devicon-photoshop-line" },
      { key: "webpack", icon: "devicon-webpack-plain" },
    ],
  },
  {
    id: "interests",
    level: "interests",
    items: [
      { key: "aws", icon: "devicon-amazonwebservices-original" },
      { key: "d3", icon: "devicon-d3js-plain" },
      { key: "ts", icon: "devicon-typescript-plain" },
      { key: "express", icon: "devicon-express-original" },
      { key: "jasmine", icon: "devicon-jasmine-plain" },
      { key: "mocha", icon: "devicon-mocha-plain" },
    ],
  },
];

export default skills;
