import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    FlatList,
    DeviceEventEmitter,
    Linking
} from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import Api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'
import amapSerive from '../../common/amapService'
import { MapView } from 'react-native-amap3d'

//行驶轨迹 界面
export default class orderTrack extends Component {
    constructor(props) {
        super(props)
        this.state = {
            coordinates: [],
            isLoading: false
        }
    }

    componentDidMount() {
        this.getTrack()
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    getTrack() {
        let params = this.props.route.params
        let obj = {
            order_sn: params.order_sn
        }
        this.setLoading(true)
        Api.getTrack(obj).then(res => {
            this.setLoading(false)
            let routes = res.msg || []
            // let routes = [{
            //     "add_time": 1685779760,
            //     "id": 1171646,
            //     "lat": "23.1357280",
            //     "lng": "113.3562650"
            // },{
            //     "add_time": 1685779760,
            //     "id": 1171646,
            //     "lat": "23.1351180",
            //     "lng": "113.3562680"
            // },{
            //     "add_time": 1685779760,
            //     "id": 1171646,
            //     "lat": "23.1359180",
            //     "lng": "113.3568950"
            // }]
            if (routes.length == 0) {
                util.onToast('轨迹还没生成')
                this.props.navigation.pop()
                return false
            }
            let coordinates = []
            for (let item of routes) {
                let obj = {
                    latitude: Number(item.lat),
                    longitude: Number(item.lng)
                }
                coordinates.push(obj)
            }
            this.setState({
                coordinates
            })

        })
    }

    render() {
        let { coordinates } = this.state
        let startPoint
        let endPoint
        let len = coordinates.length
        if (len) {
            startPoint = coordinates[0]
            if(len>1){
                endPoint = coordinates[len - 1]
            }
            
        }
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: '行驶轨迹' }} />
                {
                    coordinates.length > 0 ?
                        <MapView
                            ref={ref => (this.mapView = ref)}
                            style={{ flex: 1 }}
                            zoomLevel={16}
                            showsTraffic
                            showsZoomControls={false}
                            locationEnabled={false}
                            center={{
                                latitude: coordinates[0].latitude,
                                longitude: coordinates[0].longitude
                            }}
                            coordinate={{
                                latitude: coordinates[0].latitude,
                                longitude: coordinates[0].longitude
                            }}
                        >
                            <MapView.Polyline
                                width={5}
                                color="#FF6868"
                                coordinates={coordinates}
                            />
                            {
                                startPoint && <MapView.Marker
                                    title=""
                                    coordinate={startPoint}
                                    icon={() => (
                                        <View style={styles.location_view3}>
                                            <Image
                                                source={require('../../static/start_location.png')}
                                                resizeMode={'cover'}
                                                style={{ width: 40, height: 40 }}
                                            />
                                        </View>
                                    )}
                                >
                                    <View style={styles.customInfoWindow} />
                                </MapView.Marker>
                            }
                            {
                                endPoint && <MapView.Marker
                                    title=""
                                    coordinate={endPoint}
                                    icon={() => (
                                        <View style={styles.location_view3}>
                                            <Image
                                                source={require('../../static/end_location.png')}
                                                resizeMode={'cover'}
                                                style={{ width: 40, height: 40 }}
                                            />
                                        </View>
                                    )}
                                >
                                    <View style={styles.customInfoWindow} />
                                </MapView.Marker>
                            }
                        </MapView> : null
                }
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    customInfoWindow: {
        backgroundColor: "transparent"
    }
})