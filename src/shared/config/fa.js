import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faExclamationTriangle,
  faGlobe,
  faHome,
  faEnvelope,
  faBriefcase,
  faUserCircle,
  faFeatherAlt,
  faChevronRight,
  faChevronDown,
  faChevronUp,
  faAngleRight,
} from "@fortawesome/free-solid-svg-icons";
import {
  faGithub,
  faLinkedinIn,
  faStackOverflow,
  faTwitter,
  faJira,
} from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

library.add(
  faExclamationTriangle,
  faGlobe,
  faHome,
  faEnvelope,
  faBriefcase,
  faFeatherAlt,
  faChevronRight,
  faChevronDown,
  faChevronUp,
  faAngleRight,
  faUserCircle,
  faGithub,
  faLinkedinIn,
  faStackOverflow,
  faTwitter,
  faJira
);

// font-awesome-icon component registered globally in Phase 2
// after upgrading @fortawesome/vue-fontawesome to v3
export { FontAwesomeIcon };
