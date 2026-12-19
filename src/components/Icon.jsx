import AddCircleOutlineRounded from '@mui/icons-material/AddCircleOutlineRounded';
import KeyboardArrowRightRounded from '@mui/icons-material/KeyboardArrowRightRounded';
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded';
import LinkRounded from '@mui/icons-material/LinkRounded';
import KeyboardRounded from '@mui/icons-material/KeyboardRounded';
import ScaleRounded from '@mui/icons-material/ScaleRounded';
import ShareRounded from '@mui/icons-material/ShareRounded';
import KeyboardArrowUpRounded from '@mui/icons-material/KeyboardArrowUpRounded';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import RemoveRounded from '@mui/icons-material/RemoveRounded';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import HomeRounded from '@mui/icons-material/HomeRounded';
import AssignmentRounded from '@mui/icons-material/AssignmentRounded';
import MenuBookRounded from '@mui/icons-material/MenuBookRounded';
import BarChartRounded from '@mui/icons-material/BarChartRounded';
import SettingsRounded from '@mui/icons-material/SettingsRounded';
import LightModeRounded from '@mui/icons-material/LightModeRounded';
import DarkModeRounded from '@mui/icons-material/DarkModeRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import EditRounded from '@mui/icons-material/EditRounded';
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded';
import LayersRounded from '@mui/icons-material/LayersRounded';
import ScheduleRounded from '@mui/icons-material/ScheduleRounded';
import DragIndicatorRounded from '@mui/icons-material/DragIndicatorRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import TimerOutlined from '@mui/icons-material/TimerOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import ChangeHistoryRounded from '@mui/icons-material/ChangeHistoryRounded';
import DirectionsWalkRounded from '@mui/icons-material/DirectionsWalkRounded';
import GpsFixedRounded from '@mui/icons-material/GpsFixedRounded';
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined';
import CalendarMonthRounded from '@mui/icons-material/CalendarMonthRounded';
import StraightenRounded from '@mui/icons-material/StraightenRounded';
import DownloadRounded from '@mui/icons-material/DownloadRounded';
import UploadRounded from '@mui/icons-material/UploadRounded';
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined';
import SkipNextRounded from '@mui/icons-material/SkipNextRounded';
import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import HelpOutlineRounded from '@mui/icons-material/HelpOutlineRounded';
import FitnessCenterRounded from '@mui/icons-material/FitnessCenterRounded';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import LocalFireDepartmentRounded from '@mui/icons-material/LocalFireDepartmentRounded';
import PersonRounded from '@mui/icons-material/PersonRounded';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';

const ICONS = {
  home: HomeRounded, 'clipboard-list': AssignmentRounded, 'book-open': MenuBookRounded, 'bar-chart': BarChartRounded,
  settings: SettingsRounded, sun: LightModeRounded, moon: DarkModeRounded, plus: AddRounded, pencil: EditRounded,
  copy: ContentCopyRounded, 'trash-2': DeleteOutlineRounded, x: CloseRounded, check: CheckRounded,
  'check-circle': CheckCircleOutlineRounded, 'plus-circle': AddCircleOutlineRounded, 'chevron-right': KeyboardArrowRightRounded, layers: LayersRounded, clock: ScheduleRounded,
  'grip-vertical': DragIndicatorRounded, search: SearchRounded, eye: VisibilityOutlined, timer: TimerOutlined,
  shield: ShieldOutlined, triangle: ChangeHistoryRounded, footprints: DirectionsWalkRounded, target: GpsFixedRounded,
  sparkles: AutoAwesomeRounded, 'heart-pulse': MonitorHeartOutlined, calendar: CalendarMonthRounded, ruler: StraightenRounded,
  download: DownloadRounded, upload: UploadRounded, 'file-text': PictureAsPdfOutlined, 'skip-forward': SkipNextRounded,
  'circle-alert': ErrorOutlineRounded, info: InfoOutlined, 'triangle-alert': WarningAmberRounded,
  'chevron-up': KeyboardArrowUpRounded, 'chevron-down': KeyboardArrowDownRounded, link: LinkRounded, keyboard: KeyboardRounded, scale: ScaleRounded, share: ShareRounded, minus: RemoveRounded, 'arrow-left': ArrowBackRounded, 'circle-help': HelpOutlineRounded, dumbbell: FitnessCenterRounded, play: PlayArrowRounded,
  flame: LocalFireDepartmentRounded, person: PersonRounded, trophy: EmojiEventsOutlined
};

// size is in px; MUI icons scale with fontSize
export default function Icon({ name, size = 20, sx, ...rest }) {
  const Cmp = ICONS[name] || FitnessCenterRounded;
  return <Cmp sx={{ fontSize: size, flexShrink: 0, ...sx }} aria-hidden="true" {...rest} />;
}
