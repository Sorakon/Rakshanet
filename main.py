import sys
from PySide6.QtWidgets import QApplication
from ui.main_window import MainWindow
app=QApplication(sys.argv)
app.setApplicationName('Disaster Response V2')
w=MainWindow(); w.show()
sys.exit(app.exec())
