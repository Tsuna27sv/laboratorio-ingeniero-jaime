import add from '@material-symbols/svg-400/rounded/add.svg?raw';
import arrowForward from '@material-symbols/svg-400/rounded/arrow_forward.svg?raw';
import assignment from '@material-symbols/svg-400/rounded/assignment.svg?raw';
import build from '@material-symbols/svg-400/rounded/build.svg?raw';
import close from '@material-symbols/svg-400/rounded/close.svg?raw';
import dashboard from '@material-symbols/svg-400/rounded/dashboard.svg?raw';
import deleteIcon from '@material-symbols/svg-400/rounded/delete.svg?raw';
import desktopWindows from '@material-symbols/svg-400/rounded/desktop_windows.svg?raw';
import devicesOther from '@material-symbols/svg-400/rounded/devices_other.svg?raw';
import edit from '@material-symbols/svg-400/rounded/edit.svg?raw';
import filterAltOff from '@material-symbols/svg-400/rounded/filter_alt_off.svg?raw';
import handyman from '@material-symbols/svg-400/rounded/handyman.svg?raw';
import inventory2 from '@material-symbols/svg-400/rounded/inventory_2.svg?raw';
import laptopWindows from '@material-symbols/svg-400/rounded/laptop_windows.svg?raw';
import logout from '@material-symbols/svg-400/rounded/logout.svg?raw';
import print from '@material-symbols/svg-400/rounded/print.svg?raw';
import router from '@material-symbols/svg-400/rounded/router.svg?raw';
import schedule from '@material-symbols/svg-400/rounded/schedule.svg?raw';
import taskAlt from '@material-symbols/svg-400/rounded/task_alt.svg?raw';

const symbols = {
  add,
  arrow_forward: arrowForward,
  assignment,
  build,
  close,
  dashboard,
  delete: deleteIcon,
  desktop_windows: desktopWindows,
  devices_other: devicesOther,
  edit,
  filter_alt_off: filterAltOff,
  handyman,
  inventory_2: inventory2,
  laptop_windows: laptopWindows,
  logout,
  print,
  router,
  schedule,
  task_alt: taskAlt
};

export function icon(name) {
  return `<span class="material-icon" aria-hidden="true">${symbols[name]}</span>`;
}
