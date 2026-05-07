from lxml import etree
from typing import Dict, Any, List
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

def parse_lab_xml(xml_content: Any) -> Dict[str, Any]:
    """Parse lab report XML and extract hierarchical structure"""
    try:
        # Robust parsing: Remove encoding declaration if it's a string to avoid lxml errors
        if isinstance(xml_content, str):
            if xml_content.startswith('<?xml'):
                xml_content = xml_content.split('?>', 1)[-1]
            root = etree.fromstring(xml_content.encode('utf-8'))
        else:
            root = etree.fromstring(xml_content)
        
        return {
            "test_name": extract_text(root, ".//test_name"),
            "test_code": extract_text(root, ".//test_code"),
            "lab_name": extract_text(root, ".//lab_name"),
            "collected_at": extract_text(root, ".//collection_date"),
            "reported_at": extract_text(root, ".//report_date"),
            
            # Hierarchical structure
            "test_hierarchy": {
                "category": extract_text(root, ".//category"),
                "subcategory": extract_text(root, ".//subcategory"),
                "test_group": extract_text(root, ".//test_group")
            },
            
            # Results array
            "results": parse_results(root),
            
            # Metadata
            "raw_xml_size": len(xml_content),
            "parsed_at": datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        logger.error(f"XML parse error: {str(e)}")
        raise ValueError(f"Invalid XML format: {str(e)}")

def parse_results(root) -> List[Dict]:
    """Extract individual test results from <Test> tags"""
    results = []
    
    # Matching the actual <Test> tags in the XML
    for result in root.findall(".//Test"):
        results.append({
            "parameter_name": result.get("name") or extract_text(result, "parameter_name"),
            "parameter_code": result.get("code") or extract_text(result, "parameter_code"),
            "value": extract_text(result, "Value"),
            "unit": extract_text(result, "Unit"),
            "status": extract_text(result, "Status"),
            "normal_range": {
                "min": float_or_none(extract_text(result, ".//Low")),
                "max": float_or_none(extract_text(result, ".//High")),
                "text": "See reference range"
            }
        })
    
    return results

def extract_text(element, xpath: str) -> str | None:
    """Safely extract text from XML"""
    try:
        result = element.xpath(xpath)
        return result[0].text if result else None
    except:
        return None

def float_or_none(value: str | None) -> float | None:
    try:
        return float(value) if value else None
    except:
        return None

def determine_status(value: float | None, min_val: float | None, max_val: float | None) -> str:
    if not value:
        return "unknown"
    if min_val is not None and value < min_val:
        return "low"
    if max_val is not None and value > max_val:
        return "high"
    return "normal"
