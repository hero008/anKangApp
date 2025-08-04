import React, { Component } from 'react'
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet
} from 'react-native'
import Modal from 'react-native-modalbox'
import Api from '../api/api'
import Util from '../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
export default class regionModal extends Component {
    constructor(props) {
        super(props)
        this.state = {
            province: [],
            city: [],
            area: [],
            regionClass: 1,
            provinceActive: null,
            cityActive: null,
            areaActive: null
        }
    }

    componentDidMount(){
        this.getRegion()
    }

    getRegion() {
        let { regionClass, provinceActive, cityActive } = this.state
        let datakey = []
        if (regionClass == 2) {
            datakey['parent_id'] = provinceActive.id
        } else if (regionClass == 3) {
            datakey['parent_id'] = cityActive.id
        }
        Api.getRegion(datakey).then(res => {
            let data = res.data
            if (regionClass == 1) {
                this.setState({
                    province: data
                })
            } else if (regionClass == 2) {
                this.setState({
                    city: data
                })
            } else {
                this.setState({
                    area: data
                })
            }
        })
    }

    async onPickAddress(item, regionClass) {
        if (regionClass == 1) {
            await this.setState({
                provinceActive: item,
                city: [],
                area: [],
                cityActive: '',
                areaActive: '',
                regionClass: 2,
            })
            this.getRegion()
        } else if (regionClass == 2) {
            await this.setState({
                area: [],
                areaActive: '',
                regionClass: 3,
                cityActive: item
            })
            this.getRegion()
        } else {
            let {provinceActive,cityActive} = this.state
            await this.setState({
                areaActive: item,
            })
            this.props.onClosed()
            this.props.onConfirm(provinceActive,cityActive,item)
        }
    }

    regionModal() {
        let { isOpen } = this.props
        let { province, city, area, regionClass, provinceActive, cityActive, areaActive } = this.state
        if (!isOpen) {
            return false
        }
        let list
        let active
        if (regionClass == 1) {
            list = province
            active = provinceActive
        } else if (regionClass == 2) {
            list = city
            active = cityActive
        } else {
            list = area
            active = areaActive
        }
        return (
            <Modal
                isOpen={isOpen}
                backdropPressToClose={true}
                swipeToClose={false}
                style={styles.region_modal}
                position={'bottom'}
                onClosed={() => this.props.onClosed()}
            >
                <View style={styles.region_modal_header}>
                    <View style={{ flex: 1 }}>
                        <TouchableOpacity
                            onPress={() => this.setState({ regionClass: 1 })}
                            style={{ paddingVertical: 7 }}>
                            <Text style={regionClass == 1 ? { fontSize: 14, color: "#55B4B4" } : { fontSize: 14, color: "#333" }}>{provinceActive ? provinceActive.areaname : '请选择省'}</Text>
                        </TouchableOpacity>
                        {
                            provinceActive ?
                                <TouchableOpacity
                                    onPress={() => this.setState({ regionClass: 2 })}
                                    style={{ paddingVertical: 7 }}>
                                    <Text style={regionClass == 2 ? { fontSize: 14, color: "#55B4B4" } : { fontSize: 14, color: "#333" }}>{cityActive ? cityActive.areaname : '请选择市'}</Text>
                                </TouchableOpacity> : null
                        }
                        {
                            cityActive ?
                                <View style={{ paddingVertical: 7 }}>
                                    <Text style={regionClass == 3 ? { fontSize: 14, color: "#55B4B4" } : { fontSize: 14, color: "#333" }}>{areaActive ? areaActive.areaname : '请选择区'}</Text>
                                </View> : null
                        }
                    </View>
                    <TouchableOpacity
                        onPress={() =>this.props.onClosed()}
                    >
                        <Icon name={'close-outline'} size={20} color={'#999999'} />
                    </TouchableOpacity>
                </View>
                <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                    {
                        list.map((item, index) => {
                            return (
                                <TouchableOpacity
                                    onPress={() => this.onPickAddress(item, regionClass)}
                                    key={index} style={styles.region_item}>
                                    <Text style={[{ fontSize: 14 }, active&&item.id == active.id ? { color: "#55B4B4" } : { color: "#343F52" }]}>{item.areaname}</Text>
                                    {
                                        active&&item.id == active.id ?
                                            <Icon name={'checkmark-outline'} size={20} color={'#55B4B4'} /> : null
                                    }
                                </TouchableOpacity>
                            )
                        })
                    }
                </ScrollView>
            </Modal>
        )
    }

    render() {
        return this.regionModal()
    }
}
const styles = StyleSheet.create({
    region_modal: {
        height: Util.size.height * 0.66,
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        backgroundColor: "#fff"
    },
    region_modal_header: {
        paddingLeft: 15,
        paddingRight: 24,
        paddingVertical: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: "#f7f7f7"
    },
    region_item: {
        height: 44,
        paddingHorizontal: 15,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between'
    }
})